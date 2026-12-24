// Which fund and bond tokens are measured, and where each fact comes from. The
// rule is docs/measure/stuck-on-stellar.md. Addresses are never written here from
// memory: they are read from the issuer's own file on the day.

import { Asset, StrKey } from "@stellar/stellar-sdk";

export interface Fact {
  text: string;
  source: string;
}
export interface Token {
  code: string;
  name: string;
  issuedBy: string;
  issuer?: string;
  contract: string;
  confirmedBy: string;
  /** `at` is the day or time the issuer gives the price for. `published` is when it was put out, if told. */
  price: { value: string; currency: string; at: string; published?: string; source: string } | null;
  redemption: Fact & {
    /** schedule: on published dealing days. locked: not before a date. open: no date published. */
    kind: "schedule" | "locked" | "open";
    date: string | null;
  };
}
interface Ctx {
  /** Read a page once and keep it. */
  read: (url: string, body?: string) => Promise<string>;
  /** When the ledger closed. */
  now: Date;
}

const PUBLIC = "Public Global Stellar Network ; September 2015";
const contractOf = (code: string, issuer: string): string => new Asset(code, issuer).contractId(PUBLIC);

/** The [[CURRENCIES]] blocks of a stellar.toml, as plain fields. */
export function currencies(toml: string): Record<string, string>[] {
  return toml
    .split(/^\s*\[\[CURRENCIES\]\]/m)
    .slice(1)
    .map((block) => {
      const own = block.split(/^\s*\[/m)[0]!;
      return Object.fromEntries(
        [...own.matchAll(/^\s*(\w+)\s*=\s*(?:"([^"\n]*)"|'([^'\n]*)'|(\w+))/gm)].map((m) => [
          m[1]!,
          m[2] ?? m[3] ?? m[4] ?? "",
        ]),
      );
    });
}

const clock = (now: Date, zone: string): { day: string; time: string } => {
  const f = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, dateStyle: "short", timeStyle: "short" });
  const [day = "", time = ""] = f.format(now).split(" ");
  return { day, time };
};
/** The next day a fund takes orders: not a weekend, not on its closed list. */
export function nextDealingDay(now: Date, zone: string, cutoff: string, closed: string[]): string {
  const { day, time } = clock(now, zone);
  const d = new Date(`${day}T12:00:00Z`);
  if (time >= cutoff) d.setUTCDate(d.getUTCDate() + 1);
  const shut = new Set(closed.map((c) => c.slice(0, 10)));
  while ([0, 6].includes(d.getUTCDay()) || shut.has(d.toISOString().slice(0, 10))) {
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}

const SPIKO = "https://public-api.spiko.io/v0";
/** Cut-off times read in the funds' key information documents on 24 December 2026. */
const SPIKO_CUTOFF: Record<string, string> = {
  EUTBL: "11:30",
  USTBL: "11:30",
  UKTBL: "11:30",
  SAFO: "15:00",
  SPKCC: "11:00",
};
async function spiko({ read, now }: Ctx): Promise<Token[]> {
  const classes = JSON.parse(await read(`${SPIKO}/share-classes/`)) as {
    symbol: string;
    fundId: string;
    currency: string;
    tokens: { network: string; address: string }[];
    data: { en: { name: string } };
  }[];
  const funds = JSON.parse(await read(`${SPIKO}/funds/`)) as {
    id: string;
    slug: string;
    timezone: string;
    nonOperatingDays: string[];
  }[];
  const out: Token[] = [];
  for (const c of classes) {
    const address = c.tokens.find((t) => t.network === "Stellar")?.address;
    const fund = funds.find((f) => f.id === c.fundId);
    if (!address || !fund) continue;
    const priceUrl = `${SPIKO}/net-asset-values/${c.symbol}/latest`;
    const nav = JSON.parse(await read(priceUrl)) as {
      day: string;
      updatedAt?: string;
      amount: { value: string; currency: string };
    };
    const cutoff = SPIKO_CUTOFF[fund.slug];
    const terms = `https://cdn.spiko.finance/legal_docs/EN/KID_${c.symbol}_EN.pdf`;
    out.push({
      code: c.symbol,
      name: c.data.en.name,
      issuedBy: "Spiko",
      contract: address,
      confirmedBy: `${SPIKO}/share-classes/`,
      price: {
        value: nav.amount.value,
        currency: nav.amount.currency,
        at: nav.day.slice(0, 10),
        published: nav.updatedAt && `${nav.updatedAt.slice(0, 19)}Z`,
        source: priceUrl,
      },
      redemption: cutoff
        ? {
            kind: "schedule",
            date: nextDealingDay(now, fund.timezone, cutoff, fund.nonOperatingDays),
            text: `Orders every business day until ${cutoff}, Paris time`,
            source: terms,
          }
        : { kind: "open", date: null, text: "No cut-off time found", source: `${SPIKO}/funds/` },
    });
  }
  return out;
}

const ETHERFUSE_TOML = "https://etherfuse.com/.well-known/stellar.toml";
const ETHERFUSE_PRICES = "https://api.etherfuse.com/lookup/stablebonds";
async function etherfuse({ read }: Ctx): Promise<Token[]> {
  const prices = JSON.parse(await read(ETHERFUSE_PRICES)) as {
    calculatedAt: string;
    stablebonds: { symbol: string; bondCurrency: string; tokenPriceDecimal: string }[];
  };
  return currencies(await read(ETHERFUSE_TOML))
    .filter((c) => c.anchor_asset_type === "bond")
    .map((c) => {
      const p = prices.stablebonds.find((b) => b.symbol === c.code);
      return {
        code: c.code!,
        name: c.anchor_asset ?? c.name!,
        issuedBy: "Etherfuse",
        issuer: c.issuer!,
        contract: contractOf(c.code!, c.issuer!),
        confirmedBy: ETHERFUSE_TOML,
        price: p && {
          value: p.tokenPriceDecimal,
          currency: p.bondCurrency,
          at: prices.calculatedAt.slice(0, 19) + "Z",
          source: ETHERFUSE_PRICES,
        },
        redemption: { kind: "open", date: null, text: "Through the Etherfuse app, no date given", source: ETHERFUSE_TOML },
      } satisfies Omit<Token, "price"> & { price: Token["price"] | undefined };
    })
    .map((t) => ({ ...t, price: t.price ?? null }));
}

const CENTRIFUGE_TOML = "https://centrifuge.io/.well-known/stellar.toml";
const CENTRIFUGE_PRICES = "https://api.centrifuge.io/";
const CENTRIFUGE_QUERY = JSON.stringify({
  query: "{ tokens(limit:1000) { items { symbol totalIssuance tokenPrice tokenPriceComputedAt } } }",
});
async function centrifuge({ read }: Ctx): Promise<Token[]> {
  const { data } = JSON.parse(await read(CENTRIFUGE_PRICES, CENTRIFUGE_QUERY)) as {
    data: { tokens: { items: { symbol: string; totalIssuance: string; tokenPrice: string; tokenPriceComputedAt: string | null }[] } };
  };
  return currencies(await read(CENTRIFUGE_TOML)).map((c) => {
    // Test tokens can share a symbol, so a price is used only if one real token has it.
    const same = data.tokens.items.filter((t) => t.symbol === c.code && BigInt(t.totalIssuance ?? 0) > 0n);
    const p = same.length === 1 && BigInt(same[0]!.tokenPrice ?? 0) > 0n ? same[0]! : null;
    const when = Number(p?.tokenPriceComputedAt);
    return {
      code: c.code!,
      name: c.anchor_asset ? `${c.anchor_asset} (${c.name})` : c.name!,
      issuedBy: "Centrifuge",
      contract: c.contract!,
      confirmedBy: CENTRIFUGE_TOML,
      price: p && {
        value: (Number(BigInt(p.tokenPrice) / 1_000_000_000n) / 1e9).toString(),
        currency: "USD",
        at: when > 0 ? new Date(when).toISOString().slice(0, 19) + "Z" : "time not published",
        source: CENTRIFUGE_PRICES,
      },
      redemption: { kind: "open", date: null, text: "Contact Centrifuge, no date given", source: CENTRIFUGE_TOML },
    };
  });
}

const ONDO_TOML = "https://ondo.finance/.well-known/stellar.toml";
const ONDO_ADDRESSES = "https://docs.ondo.finance/addresses.md";
/** Ondo's own documents say redemptions on Stellar use its price contract on Ethereum. */
async function ondoPrice({ read }: Ctx): Promise<Token["price"]> {
  const row = (await read(ONDO_ADDRESSES)).split("\n").find((l) => /USDYOracleWrapper/.test(l) && /etherscan\.io/.test(l));
  const at = row?.match(/0x[0-9a-fA-F]{40}/)?.[0];
  if (!at) return null;
  // getPrice(): one number with 18 decimals.
  const answer = await read(
    "https://ethereum-rpc.publicnode.com",
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: at, data: "0x98d5fdca" }, "latest"] }),
  )
    .then((t) => (JSON.parse(t) as { result?: string }).result ?? "")
    .catch(() => "");
  if (!/^0x[0-9a-f]{64}$/.test(answer)) return null;
  const value = Number(BigInt(answer) / 1_000_000_000n) / 1e9;
  if (!(value > 0.5 && value < 5)) return null;
  return {
    value: value.toFixed(6),
    currency: "USD",
    at: `${new Date().toISOString().slice(0, 19)}Z`,
    source: `https://etherscan.io/address/${at}#readContract`,
  };
}

/** One token from an issuer's own file. */
async function single(
  ctx: Ctx,
  toml: string,
  code: string,
  rest: Pick<Token, "name" | "issuedBy" | "price" | "redemption">,
): Promise<Token[]> {
  const c = currencies(await ctx.read(toml)).find((x) => x.code === code);
  if (!c?.issuer) throw new Error(`${toml} does not list ${code}`);
  return [{ code, issuer: c.issuer, contract: contractOf(code, c.issuer), confirmedBy: toml, ...rest }];
}
const NYALA = "https://de000a4argt1.register.nyala.de";
const NYALA_TERMS = `${NYALA}/Anleihebedingungen_SpaceX_Token_ISIN_DE000A4ARGT1.pdf`;
const BITBOND = "https://bitbondsto.com/.well-known/stellar.toml";
const USDM1 = "https://usdm1.com/.well-known/stellar.toml";

/** Each issuer named in the two published lists that gives its address in a readable file. */
export const ISSUERS: { name: string; tokens: (c: Ctx) => Promise<Token[]> }[] = [
  { name: "Spiko", tokens: spiko },
  { name: "Etherfuse", tokens: etherfuse },
  { name: "Centrifuge", tokens: centrifuge },
  {
    name: "Ondo",
    tokens: async (c) =>
      single(c, ONDO_TOML, "USDY", {
        name: "Ondo US Dollar Yield",
        issuedBy: "Ondo",
        price: await ondoPrice(c),
        redemption: {
          kind: "open",
          date: null,
          text: "Requests on Stellar are reviewed one by one, no date given",
          source: "https://docs.ondo.finance/general-access-products/usdy/minting-and-redeeming",
        },
      }),
  },
  {
    name: "Cometum",
    tokens: (c) =>
      single(c, `${NYALA}/.well-known/stellar.toml`, "SPX", {
        name: "SpaceX bond",
        issuedBy: "Cometum",
        price: null,
        redemption: {
          kind: "locked",
          date: "2029-01-30",
          text: "Its term ends then. The issuer may extend it by a year at a time, to 30 January 2031 at the latest",
          source: NYALA_TERMS,
        },
      }),
  },
  {
    name: "Bitbond",
    tokens: (c) =>
      single(c, BITBOND, "BB1", {
        name: "Bitbond Finance bond 1",
        issuedBy: "Bitbond",
        price: null,
        redemption: {
          kind: "locked",
          date: "2029-07-01",
          text: "It matures then. Only the issuer may repay it earlier, once a year",
          source: BITBOND,
        },
      }),
  },
  {
    name: "Marshall Islands",
    tokens: (c) =>
      single(c, USDM1, "USDM1", {
        name: "Marshall Islands sovereign bond",
        issuedBy: "Marshall Islands",
        price: null,
        redemption: { kind: "open", date: null, text: "Redeemed at par on request, no date given", source: "https://usdm1.com" },
      }),
  },
];

/** Named in the two published lists, but their address could not be confirmed. */
export const NOT_CONFIRMED: { name: string; why: string }[] = [
  { name: "Franklin Templeton: BENJI, gBENJI, sgBENJI, iBENJI", why: "its site refuses automated reads" },
  { name: "WisdomTree: 13 digital funds", why: "its site refuses automated reads" },
  { name: "Realiz: VuMe Bond 2030 (TPT30)", why: "we found no address published by the issuer" },
  { name: "ABN AMRO: APOCBOND", why: "we found no address published by the issuer" },
  { name: "Mercado Bitcoin: credit notes", why: "we found no address published by the issuer" },
];

/** Throws unless the address is a real one and the issuer's own file contains it. */
export async function confirm(t: Token, read: Ctx["read"]): Promise<void> {
  const file = await read(t.confirmedBy);
  const said = t.issuer ?? t.contract;
  if (!StrKey.isValidContract(t.contract) || (t.issuer && !StrKey.isValidEd25519PublicKey(t.issuer))) {
    throw new Error(`${t.code}: not a valid address`);
  }
  if (!file.includes(said)) throw new Error(`${t.code}: ${t.confirmedBy} does not contain ${said}`);
}
