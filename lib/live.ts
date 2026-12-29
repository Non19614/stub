// Sales as the contract stores them, many in one request. Read-only, and safe for
// the browser.

import { patient, Address, Contract, scValToNative, server, u32, xdr } from "./stellar";

export interface LiveSale {
  id: number;
  stage: "open" | "sold";
  seller: string;
  /** The best bid, or what the buyer paid. 0 if nobody has bid. */
  bid: bigint;
  closes: number;
  /** The token it is priced in. */
  cash: string;
  /** Lowest first bid. */
  lowest: bigint;
  /** The seller's part of anything above what the buyer is owed. */
  sellerBps: number;
}

const slot = (stub: string, name: "Sale" | "Best", id: number): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(stub).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(name), u32(id)]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );

/** The number of the newest sale. */
async function newest(stub: string): Promise<number> {
  const { entries } = await patient(() => server.getLedgerEntries(new Contract(stub).getFootprint()));
  const v = entries[0]?.val;
  if (v?.type !== "contractData" || v.contractData.val.type !== "scvContractInstance") return 0;
  for (const { key, val } of v.contractData.val.instance.storage ?? []) {
    const k = [scValToNative(key)].flat()[0] as unknown;
    if (k === "Next") return Number(scValToNative(val));
  }
  return 0;
}

/** Sales among the newest `many` that take bids now, or are sold and waiting. Newest first. */
export async function liveSales(stub: string, many = 100): Promise<LiveSale[]> {
  const last = await newest(stub);
  const ids = Array.from({ length: Math.min(many, last) }, (_, i) => last - i);
  if (ids.length === 0) return [];
  const keys = ids.flatMap((id) => [slot(stub, "Sale", id), slot(stub, "Best", id)]);
  const { entries } = await patient(() => server.getLedgerEntries(...keys));
  const sales = new Map<number, { stage: number; t: { seller: string; cash: string; bids_close: bigint; lowest: bigint; seller_bps: number } }>();
  const bids = new Map<number, bigint>();
  for (const e of entries) {
    if (e.val.type !== "contractData") continue;
    const [name, id] = scValToNative(e.val.contractData.key) as [string, number];
    const val = scValToNative(e.val.contractData.val) as never;
    if (name === "Sale") sales.set(id, val);
    else bids.set(id, (val as { cash: bigint }).cash);
  }
  const now = Date.now() / 1000;
  return ids.flatMap((id) => {
    const s = sales.get(id);
    if (!s || s.stage > 1) return [];
    const closes = Number(s.t.bids_close);
    if (s.stage === 0 && closes <= now) return [];
    const stage = s.stage === 0 ? ("open" as const) : ("sold" as const);
    return [
      {
        id,
        stage,
        seller: String(s.t.seller),
        bid: bids.get(id) ?? 0n,
        closes,
        cash: String(s.t.cash),
        lowest: BigInt(s.t.lowest),
        sellerBps: Number(s.t.seller_bps),
      },
    ];
  });
}

/** A sale this seller has open for bids in this money, or 0. */
export const openSaleOf = async (stub: string, seller: string, cash: string): Promise<number> =>
  (await liveSales(stub)).find((s) => s.stage === "open" && s.seller === seller && s.cash === cash)?.id ?? 0;
