// The lenders' pool that buys locked shares at once: contracts/pool. Its address, the
// calls a visitor makes, and typed reads. Safe for the browser.

import live from "../deployment.json";
import { UNIT } from "./demo";
import type { Deployment } from "./deploy";
import { Address, addr, i128, nativeToScVal, patient, scValToNative, server, u32, u64, view, xdr, type Call } from "./stellar";

const deployment: Deployment = live;

/** Blend's own lending pool on testnet, "TestnetV2", and the test USDC it lends. Not ours. */
export const BLEND = "CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF";
export const BLEND_USDC = "CAQCFVLOBK5GIULPNZRGATJJMIZL5BSP7X5YJVMGCPTUEPFM4AVSRCJU";
export const BLEND_USDC_ISSUER = "GATALTGTWIOT6BUDBCZM3Q4OQ4BO2COLOAZ7IYSKPLC2PMSOPPGF5V56";

/** Empty if this site has none. */
export const POOL: string = deployment.pool ?? "";
/** The quarterly fund whose shares the pool buys. It pays in Blend's test USDC. */
export const POOL_FUND: string = deployment.poolFund ?? "";
export const HAS_POOL = POOL !== "" && POOL_FUND !== "";

/** Set once, in the contract's constructor. */
export const POOL_LIMITS = { payBps: 9_600, rateBps: 1_000, sellerBps: 5_000, saleBps: 5_000 } as const;
export const limitsVal = (): xdr.ScVal =>
  nativeToScVal(
    {
      pay_bps: BigInt(POOL_LIMITS.payBps),
      rate_bps: POOL_LIMITS.rateBps,
      sale_bps: BigInt(POOL_LIMITS.saleBps),
      seller_bps: POOL_LIMITS.sellerBps,
    },
    {
      type: {
        pay_bps: ["symbol", "i128"],
        rate_bps: ["symbol", "u32"],
        sale_bps: ["symbol", "i128"],
        seller_bps: ["symbol", "u32"],
      },
    },
  );

/** How many shares a visitor may sell in one press. */
export const SIZES = [5n * UNIT, 10n * UNIT, 20n * UNIT] as const;
/** The test USDC a visitor who lends gets from us, and how often one test wallet may. */
export const GIFT = 10n * UNIT;
export const MAX_GIFTS = 3;

/** What `n` shares get at once, and the most their stub can pay, before interest. */
export function offer(n: bigint, priceBps = 10_000n): { now: bigint; stub: bigint } {
  const face = (n * priceBps) / 10_000n;
  const now = (face * BigInt(POOL_LIMITS.payBps)) / 10_000n;
  return { now, stub: ((face - now) * BigInt(POOL_LIMITS.sellerBps)) / 10_000n };
}

/** Error numbers from contracts/pool/src/lib.rs, in plain words. */
export const POOL_ERRORS: Record<number, string> = {
  102: "that is too little",
  103: "the pool would pay less than you agreed to",
  104: "that is more than the pool puts into one sale right now",
  105: "that is more than your part of the pool",
  106: "the pool did not buy that sale",
  107: "the fund is not buying these shares right now",
  108: "part of the pool waits for the fund. Take out less, or come back when it has paid",
};

const call = (fn: string, ...args: xdr.ScVal[]): Call => ({ contract: POOL, fn, args });
/** `close`: unix seconds, in the future. The seller signs it: see the contract. */
export const sellNowCall = (seller: string, n: bigint, min: bigint, close: number): Call =>
  call("sell_now", addr(seller), i128(n), i128(min), u64(close));
export const depositCall = (lender: string, cash: bigint, pool = POOL): Call => ({
  ...call("deposit", addr(lender), i128(cash)),
  contract: pool,
});
export const leaveCall = (lender: string, units: bigint, min: bigint): Call =>
  call("leave", addr(lender), i128(units), i128(min));
/** Needs nobody's permission, and pays only the pool. */
export const collectCall = (id: number): Call => call("collect", u32(id));

export interface PoolView {
  /** The pool's cash in Blend, with interest up to now. */
  inBlend: bigint;
  /** What it paid for shares that still wait for the fund, and what they will bring in. */
  cost: bigint;
  face: bigint;
  units: bigint;
  sales: number;
  /** The most that one sale can get now. */
  most: bigint;
}
export async function readPool(): Promise<PoolView> {
  const s = (await view(POOL, "state")) as { in_blend: bigint; most: bigint; totals: Record<string, bigint> };
  const t = s.totals;
  return {
    inBlend: s.in_blend,
    cost: t.cost!,
    face: t.face!,
    units: t.units!,
    sales: Number(t.sales),
    most: s.most,
  };
}
export const readUnits = async (who: string): Promise<bigint> => BigInt((await view(POOL, "units", addr(who))) as bigint);
/** What a lender would be paid for their units, as the contract works it out. */
export const worth = (p: PoolView, units: bigint): bigint => (p.units === 0n ? 0n : (units * (p.inBlend + p.cost)) / p.units);

const slot = (contract: string, name: string, n: number): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contract).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(name), u32(n)]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
async function stored(name: string, ns: number[]): Promise<Map<number, unknown>> {
  const found = new Map<number, unknown>();
  if (ns.length === 0) return found;
  const { entries } = await patient(() => server.getLedgerEntries(...ns.map((n) => slot(POOL, name, n))));
  for (const e of entries) {
    if (e.val.type !== "contractData") continue;
    const [, n] = scValToNative(e.val.contractData.key) as [string, number];
    found.set(n, scValToNative(e.val.contractData.val));
  }
  return found;
}
export interface Bought {
  id: number;
  /** What the pool has not had back, what is still to come, and what came in. */
  cost: bigint;
  face: bigint;
  back: bigint;
}
/** The pool's newest purchases first. Two requests, however many there are. */
export async function readBought(sales: number, most: number): Promise<Bought[]> {
  const ns = Array.from({ length: Math.min(sales, most) }, (_, i) => sales - i);
  const ids = await stored("Nth", ns);
  const known = ns.flatMap((n) => (ids.has(n) ? [Number(ids.get(n))] : []));
  const claims = await stored("Claim", known);
  return known.flatMap((id) => {
    const c = claims.get(id) as { cost: bigint; face: bigint; counted: bigint } | undefined;
    return c ? [{ id, cost: c.cost, face: c.face, back: c.counted }] : [];
  });
}
