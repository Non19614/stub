// A fund that a visitor opens themselves, on the page for issuers. The contracts are the
// ones our own demo uses, unchanged: contracts/stated for the fund and contracts/discount
// for the pool. The visitor's wallet puts both on testnet, and it alone says what a share
// is worth and what the fund pays. Safe for the browser.

import deployment from "../deployment.json";
import { ONE_PRESS, BLEND, BLEND_USDC, STATED, TERMS, limitsVal, type Offer } from "./pool";
import { Address, addr, i128, patient, server, view, xdr, type Call } from "./stellar";

/** The code each one must have, as in contracts/linux.sha256. A test compares them. */
export const CODE = {
  stated: "87e0c01caa9fd0161e493292133aead1a0525d9e3df96dd4eaaa63a8d865fb07",
  discount: "4f5ccf5ef8d05984f095262bb0da59fbddf1a4dd42b37db82f5049b4751577a5",
} as const;

/** What the fund's name may be. Four characters follow it, so that two funds never share a token. */
export const NAME = { most: 8, least: 3 } as const;
export const goodName = (s: string): boolean => new RegExp(`^[A-Z]{${NAME.least},${NAME.most}}$`).test(s);
const TAIL = 4;
export const nameOf = (code: string): string => code.slice(0, -TAIL);

/** What an issuer may choose, in percent. */
export const OWN_CHOICES = {
  pay: { from: 50, to: 90, step: 5 },
  share: { from: 0, to: 90, step: 10 },
  value: { from: 50, to: 120, step: 5 },
} as const;
export interface Chosen {
  pay: number;
  share: number;
}
export const OWN_FIRST: Chosen = { pay: 70, share: 50 };
/** What our test lender puts into a new pool. One sale may take half of it. */
export const OWN_START = 4n * ONE_PRESS;

export interface OwnFund {
  pool: string;
  fund: string;
  shares: string;
  /** The share's code on Stellar: the name and four characters. */
  code: string;
  /** Who says what a share is worth, and what the fund pays. */
  admin: string;
  payBps: number;
  sellerBps: number;
  /** What the fund last said a share is worth, in hundredths of a percent of one USDC. */
  valueBps: bigint;
  /** Stub accepts this fund, so its shares can be sold. */
  approved: boolean;
}
export const offerFor = (o: Pick<OwnFund, "pool" | "fund" | "payBps">): Offer => ({ kind: "stuck", pool: o.pool, fund: o.fund, payBps: o.payBps });

/** For the constructors of contracts/stated and contracts/discount. */
export const fundArgs = (admin: string, shares: string): xdr.ScVal[] => [addr(admin), addr(shares), addr(BLEND_USDC), i128(STATED.bps)];
export const poolArgs = (fund: string, c: Chosen): xdr.ScVal[] => [
  addr(deployment.stub),
  addr(BLEND),
  addr(fund),
  limitsVal({ kind: "stuck", pool: "", fund, payBps: c.pay * 100 }, c.share * 100),
];
export const stateCall = (fund: string, bps: bigint): Call => ({ contract: fund, fn: "state", args: [i128(bps)] });

const instance = (id: string): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(id).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
/** The hash of the code that runs at each address. "" if there is none. */
async function codeAt(...ids: string[]): Promise<string[]> {
  const { entries } = await patient(() => server.getLedgerEntries(...ids.map(instance)));
  const found = new Map<string, string>();
  for (const e of entries) {
    if (e.val.type !== "contractData" || e.val.contractData.val.type !== "scvContractInstance") continue;
    const run = e.val.contractData.val.instance.executable;
    if (run.type !== "contractExecutableWasm") continue;
    found.set(Address.fromScAddress(e.val.contractData.contract).toString(), run.wasmHash.toString());
  }
  return ids.map((id) => found.get(id) ?? "");
}

/**
 * The fund behind a pool, or null if this is not one that a visitor opened here. It must run
 * exactly our code, sell through our Stub, wait in Blend, and have limits a visitor may choose.
 */
export async function readOwn(pool: string): Promise<OwnFund | null> {
  if ((await codeAt(pool))[0] !== CODE.discount) return null;
  const s = (await view(pool, "setup")) as Record<"stub" | "blend" | "fund" | "shares" | "cash", string> & { limits: Record<string, bigint | number> };
  const l = s.limits;
  const [pay, seller] = [Number(l.pay_bps), Number(l.seller_bps)];
  const inside = (n: number, r: { from: number; to: number }): boolean => n >= r.from * 100 && n <= r.to * 100;
  const usual =
    inside(pay, OWN_CHOICES.pay) &&
    inside(seller, OWN_CHOICES.share) &&
    Number(l.rate_bps) === TERMS.rateBps &&
    Number(l.sale_bps) === TERMS.saleBps &&
    Number(l.max_age) === STATED.maxAge &&
    BigInt(l.top_bps!) === STATED.topBps;
  if (s.stub !== deployment.stub || s.blend !== BLEND || s.cash !== BLEND_USDC || !usual) return null;
  if ((await codeAt(s.fund))[0] !== CODE.stated) return null;
  const [meta, value, token, approved] = await Promise.all([
    view(s.fund, "meta") as Promise<{ admin: string }>,
    view(s.fund, "value") as Promise<{ bps: bigint }>,
    view(s.shares, "name") as Promise<string>,
    view(deployment.stub, "is_approved", addr(s.fund), addr(s.shares), addr(s.cash)).then(Boolean),
  ]);
  const [code = "", issuer] = String(token).split(":");
  if (issuer !== deployment.issuer || !goodName(nameOf(code))) return null;
  return { pool, fund: s.fund, shares: s.shares, code, admin: meta.admin, payBps: pay, sellerBps: seller, valueBps: BigInt(value.bps), approved };
}

/** Who has what in the end, for shares that the fund says are worth `face`. Before interest. */
export function endingFor(face: bigint, c: Chosen, percent: number): { cash: bigint; stub: bigint; waited: bigint; lenders: bigint } {
  const cash = (face * BigInt(c.pay)) / 100n;
  const waited = (face * BigInt(percent)) / 100n;
  const over = waited > cash ? waited - cash : 0n;
  const stub = (over * BigInt(c.share)) / 100n;
  return { cash, stub, waited, lenders: waited - stub - cash };
}
