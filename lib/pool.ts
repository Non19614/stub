// The three lenders' pools that buy locked shares at once: contracts/pool and
// contracts/discount. Their addresses, the calls a visitor makes, and typed reads.
// Safe for the browser.

import live from "../deployment.json";
import { UNIT } from "./demo";
import type { Deployment } from "./deploy";
import { splitOver } from "./quote";
import { Address, addr, i128, nativeToScVal, patient, scValToNative, server, u32, u64, view, xdr, type Call } from "./stellar";

const deployment: Deployment = live;

/** Blend's own lending pool on testnet, "TestnetV2", and the test USDC it lends. Not ours. */
export const BLEND = "CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF";
export const BLEND_USDC = "CAQCFVLOBK5GIULPNZRGATJJMIZL5BSP7X5YJVMGCPTUEPFM4AVSRCJU";
export const BLEND_USDC_ISSUER = "GATALTGTWIOT6BUDBCZM3Q4OQ4BO2COLOAZ7IYSKPLC2PMSOPPGF5V56";

/** One of the pools, and the fund whose shares it buys. Both pay in Blend's test USDC. */
export interface Offer {
  kind: "stuck" | "steady";
  /** Empty if this site has none. */
  pool: string;
  fund: string;
  /** Set once, in the contract's constructor. */
  payBps: number;
}
/** For a fund that people cannot get out of, and that may pay less than it says. */
export const STUCK: Offer = {
  kind: "stuck",
  pool: deployment.stuckPool ?? "",
  fund: deployment.stuckFund ?? "",
  payBps: 7_000,
};
/** The same fund and the same contract, at a price that suits the lenders better. */
export const LOWER: Offer = { kind: "stuck", pool: deployment.pool60 ?? "", fund: deployment.stuckFund ?? "", payBps: 6_000 };
/** For a fund with a fixed price, which pays a little each quarter. */
export const STEADY: Offer = { kind: "steady", pool: deployment.pool ?? "", fund: deployment.poolFund ?? "", payBps: 9_600 };
/** The ones this site has. The first is what a visitor sees first. */
export const OFFERS: readonly Offer[] = [STUCK, LOWER, STEADY].filter((o) => o.pool !== "" && o.fund !== "");
/** What it pays at once, in percent. No two of ours pay the same, so this names one. */
export const paysOf = (o: Offer): number => o.payBps / 100;
/** The pool a link asks for, such as /lend?pays=60. */
export const askedFor = (search: string): Offer | undefined => OFFERS.find((o) => String(paysOf(o)) === new URLSearchParams(search).get("pays"));
export const HAS_POOL = OFFERS.length > 0;
export const HAS_STUCK = OFFERS.includes(STUCK);
/** The offer whose pool has this address. */
export const offerOf = (pool: string): Offer | null => OFFERS.find((o) => o.pool === pool) ?? null;

/** The same in both contracts. */
export const TERMS = { rateBps: 1_000, sellerBps: 5_000, saleBps: 5_000 } as const;
/** The discount pool uses no value that is older than this, or above 120%. */
export const STATED = { bps: 10_000n, maxAge: 100 * 24 * 3_600, topBps: 12_000n } as const;

/** The limits, for either contract's constructor. */
export const limitsVal = (o: Offer, sellerBps: number = TERMS.sellerBps): xdr.ScVal => {
  const stuck = o.kind === "stuck";
  return nativeToScVal(
    {
      ...(stuck ? { max_age: BigInt(STATED.maxAge) } : {}),
      pay_bps: BigInt(o.payBps),
      rate_bps: TERMS.rateBps,
      sale_bps: BigInt(TERMS.saleBps),
      seller_bps: sellerBps,
      ...(stuck ? { top_bps: STATED.topBps } : {}),
    },
    {
      type: {
        ...(stuck ? { max_age: ["symbol", "u64"] } : {}),
        pay_bps: ["symbol", "i128"],
        rate_bps: ["symbol", "u32"],
        sale_bps: ["symbol", "i128"],
        seller_bps: ["symbol", "u32"],
        ...(stuck ? { top_bps: ["symbol", "i128"] } : {}),
      },
    },
  );
};

/** How many shares a visitor sells in one press. */
export const ONE_PRESS = 10n * UNIT;
/** The test USDC a visitor who lends gets from us, and how often one test wallet may. */
export const GIFT = 10n * UNIT;
export const MAX_GIFTS = 3;

/** What the visitor's shares get at once from this pool, if a share is worth one unit of cash. */
export const cashNow = (o: Offer): bigint => (ONE_PRESS * BigInt(o.payBps)) / 10_000n;
/** Who has what in the end, if the fund pays `percent`. Before interest, which goes to the lenders. */
export function ending(o: Offer, percent: number): { waited: bigint; stub: bigint; seller: bigint; lenders: bigint } {
  const [cash, waited] = [cashNow(o), (ONE_PRESS * BigInt(percent)) / 100n];
  const stub = splitOver(waited, cash, TERMS.sellerBps).seller;
  return { waited, stub, seller: cash + stub, lenders: waited - stub - cash };
}

/** Error numbers from the pools, in plain words. */
export const POOL_ERRORS: Record<number, string> = {
  102: "that is too little",
  103: "the pool would pay less than you agreed to",
  104: "that is more than the pool puts into one sale right now",
  105: "that is more than your part of the pool",
  106: "the pool did not buy that sale",
  107: "the fund is not buying these shares right now",
  108: "part of the pool waits for the fund. Take out less, or come back when it has paid",
  109: "the fund has not said for a while what a share is worth",
};

const call = (contract: string, fn: string, ...args: xdr.ScVal[]): Call => ({ contract, fn, args });
/** `close`: unix seconds, in the future. The seller signs it: see the contract. */
export const sellNowCall = (pool: string, seller: string, n: bigint, min: bigint, close: number): Call =>
  call(pool, "sell_now", addr(seller), i128(n), i128(min), u64(close));
export const depositCall = (pool: string, lender: string, cash: bigint): Call =>
  call(pool, "deposit", addr(lender), i128(cash));
export const leaveCall = (pool: string, lender: string, units: bigint, min: bigint): Call =>
  call(pool, "leave", addr(lender), i128(units), i128(min));
/** Needs nobody's permission, and pays only the pool. */
export const collectCall = (pool: string, id: number): Call => call(pool, "collect", u32(id));

export interface PoolView {
  /** The pool's cash in Blend, with interest up to now. */
  inBlend: bigint;
  /** What it paid for shares that still wait for the fund. */
  cost: bigint;
  /** What they bring in if the fund pays all that it says. */
  face: bigint;
  /** What they count for when a lender leaves, and when one joins. */
  low: bigint;
  high: bigint;
  units: bigint;
  sales: number;
  /** The most that one sale can get now. */
  most: bigint;
}
export async function readPool(o: Offer): Promise<PoolView> {
  const s = (await view(o.pool, "state")) as Record<"in_blend" | "most", bigint> &
    Partial<Record<"low" | "high" | "value_bps", bigint>> & { totals: Record<string, bigint> };
  const t = s.totals;
  const face = t.face ?? (t.shares! * s.value_bps!) / 10_000n;
  return {
    inBlend: s.in_blend,
    cost: t.cost!,
    face,
    low: s.low ?? t.cost!,
    high: s.high ?? face,
    units: t.units!,
    sales: Number(t.sales),
    most: s.most,
  };
}
export const readUnits = async (o: Offer, who: string): Promise<bigint> =>
  BigInt((await view(o.pool, "units", addr(who))) as bigint);
/** What a lender would be paid for their units, as the contract works it out. */
export const worth = (p: PoolView, units: bigint): bigint => (p.units === 0n ? 0n : (units * (p.inBlend + p.low)) / p.units);

const slot = (contract: string, name: string, n: number): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contract).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(name), u32(n)]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
async function stored(pool: string, name: string, ns: number[]): Promise<Map<number, unknown>> {
  const found = new Map<number, unknown>();
  if (ns.length === 0) return found;
  const { entries } = await patient(() => server.getLedgerEntries(...ns.map((n) => slot(pool, name, n))));
  for (const e of entries) {
    if (e.val.type !== "contractData") continue;
    const [, n] = scValToNative(e.val.contractData.key) as [string, number];
    found.set(n, scValToNative(e.val.contractData.val));
  }
  return found;
}
export interface Bought {
  id: number;
  /** Shares that still wait for the fund, and the cash that came in. */
  waits: bigint;
  back: bigint;
}
/** The pool's newest purchases first. Two requests, however many there are. */
export async function readBought(o: Offer, sales: number, most: number): Promise<Bought[]> {
  const ns = Array.from({ length: Math.min(sales, most) }, (_, i) => sales - i);
  const ids = await stored(o.pool, "Nth", ns);
  const known = ns.flatMap((n) => (ids.has(n) ? [Number(ids.get(n))] : []));
  const claims = await stored(o.pool, "Claim", known);
  return known.flatMap((id) => {
    const c = claims.get(id) as { shares?: bigint; face?: bigint; counted: bigint } | undefined;
    // The steady fund pays one unit for a share, so there `face` is the number of shares.
    return c ? [{ id, waits: c.shares ?? c.face!, back: c.counted }] : [];
  });
}
