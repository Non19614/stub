// Records on Stellar are archived when their paid time runs out: after 7 days on
// testnet, unless somebody pays for more. Anyone may pay, for anyone's records, so
// this needs no key of ours. An archived record is not lost, but the first person to
// need it again has a slower and dearer transaction.

import { Address, Operation, SorobanDataBuilder } from "@stellar/stellar-sdk";
import type { Deployment } from "./deploy";
import { BLEND, BLEND_USDC } from "./pool";
import { friendbot, patient, send, server, u32, view, xdr } from "./stellar";

const P = xdr.ContractDataDurability.persistent;
const data = (contract: string, key: xdr.ScVal): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({ contract: new Address(contract).toScAddress(), key, durability: P }),
  );
const instance = (contract: string): xdr.LedgerKey => data(contract, xdr.ScVal.scvLedgerKeyContractInstance());
const record = (contract: string, name: string, ...more: xdr.ScVal[]): xdr.LedgerKey =>
  data(contract, xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(name), ...more]));
const code = (hash: string): xdr.LedgerKey =>
  xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: Buffer.from(hash, "hex") }));

/** What the demo cannot run without: its contracts, their code, and the approved funds. */
export function essentials(d: Deployment, hashes: Iterable<string>, usdc: string): xdr.LedgerKey[] {
  const at = (a: string) => new Address(a).toScVal();
  const contracts = [d.stub, d.shares, d.cash, d.fund, d.fakeFund, d.usdcFund, d.quarterlyFund, d.poolFund, d.pool, d.stuckFund, d.stuckPool, d.pool60].filter((c) => c !== undefined);
  return [
    ...contracts.map(instance),
    ...[...hashes].map(code),
    record(d.stub, "Approved", at(d.fund), at(d.shares), at(d.cash)),
    ...(d.quarterlyFund ? [record(d.stub, "Approved", at(d.quarterlyFund), at(d.shares), at(d.cash))] : []),
    ...(d.poolFund ? [record(d.stub, "Approved", at(d.poolFund), at(d.shares), at(BLEND_USDC))] : []),
    ...(d.stuckFund ? [record(d.stub, "Approved", at(d.stuckFund), at(d.shares), at(BLEND_USDC))] : []),
    ...[d.pool, d.stuckPool, d.pool60].flatMap((p) => (p ? [record(BLEND, "Positions", at(p))] : [])),
    ...(d.usdcFund ? [record(d.stub, "Approved", at(d.usdcFund), at(d.shares), at(usdc))] : []),
  ];
}
/** What a pool wrote down about each sale it bought. */
export async function claims(pool: string): Promise<xdr.LedgerKey[]> {
  const { totals } = (await view(pool, "state")) as { totals: { sales: number } };
  const ns = Array.from({ length: totals.sales }, (_, i) => i + 1);
  const out: xdr.LedgerKey[] = [];
  for (let i = 0; i < ns.length; i += 20) {
    const ids = await Promise.all(ns.slice(i, i + 20).map((n) => view(pool, "nth", u32(n))));
    for (const [j, id] of ids.entries()) out.push(record(pool, "Nth", u32(ns[i + j]!)), record(pool, "Claim", u32(Number(id))));
  }
  return out;
}
/** The sales themselves, newest last: what was agreed, the best bid, and the contract that holds the shares. */
export async function sales(stub: string): Promise<xdr.LedgerKey[]> {
  const out: xdr.LedgerKey[] = [];
  for (let from = 1; ; from += 20) {
    const ids = Array.from({ length: 20 }, (_, i) => from + i);
    const all = (await Promise.all(ids.map((id) => view(stub, "sale", u32(id))))) as ({ holder: string } | null | undefined)[];
    for (const [i, s] of all.entries()) {
      if (s) out.push(record(stub, "Sale", u32(ids[i]!)), record(stub, "Best", u32(ids[i]!)), instance(s.holder));
    }
    if (!all.at(-1)) return out; // sale numbers have no gaps
  }
}

export interface Life {
  key: xdr.LedgerKey;
  /** Ledgers it still has. Below zero: archived already. */
  left: number;
}
/** How long each record that exists has left. */
export async function lives(keys: xdr.LedgerKey[]): Promise<Life[]> {
  const out: Life[] = [];
  for (let i = 0; i < keys.length; i += 100) {
    const r = await patient(() => server.getLedgerEntries(...keys.slice(i, i + 100)));
    for (const e of r.entries) out.push({ key: e.key, left: (e.liveUntilLedgerSeq ?? 0) - r.latestLedger });
  }
  return out;
}

/** Pay for `ledgers` more, for each of these. A few at a time, so that no transaction is too big. */
export async function extend(keys: xdr.LedgerKey[], ledgers: number): Promise<string[]> {
  const payer = await friendbot();
  const hashes: string[] = [];
  for (let i = 0; i < keys.length; i += 25) {
    const footprint = new SorobanDataBuilder().setReadOnly(keys.slice(i, i + 25)).build();
    const r = await send(payer, Operation.extendFootprintTtl({ extendTo: ledgers }), { footprint });
    hashes.push(r.hash);
  }
  return hashes;
}
