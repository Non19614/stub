// Picks out, from the archive's records, who holds the tokens we watch, and the
// bids and pools that would buy them. Records must arrive newest file first.

import { Address, Asset, StrKey, scValToNative, xdr } from "@stellar/stellar-sdk";

export interface Watched {
  code: string;
  /** Only for classic Stellar assets. */
  issuer?: string;
  /** The token contract. A classic asset has one too, for balances held by contracts. */
  contract: string;
}
export interface Held {
  amount: bigint;
  archived: boolean;
}
export interface Bid {
  seller: string;
  token: number;
  /** What the bid pays with, how much of it, and how many tokens it wants for one. */
  pays: string;
  amount: bigint;
  tokensPerUnit: number;
}
export interface ClassicPool {
  id: string;
  a: string;
  b: string;
  reserveA: bigint;
  reserveB: bigint;
}

const TRUSTLINE = 1;
const OFFER = 2;
const POOL = 5;
const CONTRACT_DATA = 6;
const DELETED = 1;
const INSTANCE = 20;
const LIST = 16;
const PERSISTENT = "persistent";

const text = (b: Buffer, from: number, to: number): string => b.toString("latin1", from, to);
const rawKey = (g: string): string => Buffer.from(StrKey.decodeEd25519PublicKey(g)).toString("latin1");
const rawContract = (c: string): string => Buffer.from(StrKey.decodeContract(c)).toString("latin1");

export const assetName = (a: xdr.Asset): string => {
  const asset = Asset.fromOperation(a);
  return asset.isNative() ? "XLM" : `${asset.getCode()}-${asset.getIssuer()}`;
};

export class LedgerState {
  private readonly classic = new Map<string, number>();
  private readonly contracts = new Map<string, number>();
  private readonly issuers: Buffer[];
  private seen = new Set<string>();
  private readonly offersSeen = Array.from({ length: 16 }, () => new Set<number>());
  private list: "live" | "hot" = "live";
  private readonly found: Record<"live" | "hot", Map<string, bigint>[]>;
  readonly supply = new Map<number, bigint>();
  readonly decimals = new Map<number, number>();
  readonly bids: Bid[] = [];
  readonly pools: ClassicPool[] = [];
  records = 0;

  constructor(readonly watched: Watched[]) {
    watched.forEach((w, i) => {
      if (w.issuer) this.classic.set(w.code.padEnd(w.code.length > 4 ? 12 : 4, "\0") + rawKey(w.issuer), i);
      this.contracts.set(rawContract(w.contract), i);
    });
    this.issuers = [...new Set(watched.flatMap((w) => (w.issuer ? [w.issuer] : [])))].map((g) =>
      Buffer.from(StrKey.decodeEd25519PublicKey(g)),
    );
    const empty = () => watched.map(() => new Map<string, bigint>());
    this.found = { live: empty(), hot: empty() };
  }

  start(list: "live" | "hot"): void {
    this.list = list;
    this.seen = new Set();
  }

  /** True the first time only: later records with this key are older. */
  private first(k: string): boolean {
    if (this.seen.has(k)) return false;
    this.seen.add(k);
    return true;
  }

  read(r: Buffer): void {
    this.records++;
    const kind = r.readInt32BE(0);
    if (kind < 0) return; // the file's own description
    const gone = kind === DELETED;
    // An entry has the ledger of its last change before its type. A deletion has not.
    const type = r.readInt32BE(gone ? 4 : 8);
    const p = gone ? 8 : 12;
    if (type === TRUSTLINE) this.trustline(r, p, gone);
    else if (type === CONTRACT_DATA) this.contractData(r, gone ? p : p + 4, gone);
    else if (type === OFFER) this.offer(r, p, gone);
    else if (type === POOL) this.pool(r, p, gone);
  }

  private trustline(r: Buffer, p: number, gone: boolean): void {
    const asset = r.readInt32BE(p + 36);
    if (asset !== 1 && asset !== 2) return;
    const code = asset === 1 ? 4 : 12;
    const issuerAt = p + 40 + code + 4;
    const i = this.classic.get(text(r, p + 40, p + 40 + code) + text(r, issuerAt, issuerAt + 32));
    if (i === undefined) return;
    const who = Address.account(r.subarray(p + 4, p + 36) as never).toString();
    if (!this.first(`t${i}${who}`) || gone) return;
    const amount = r.readBigInt64BE(issuerAt + 32);
    if (amount > 0n && who !== this.watched[i]!.issuer) this.found[this.list][i]!.set(who, amount);
  }

  private contractData(r: Buffer, p: number, gone: boolean): void {
    if (r.readInt32BE(p) !== 1) return;
    const i = this.contracts.get(text(r, p + 4, p + 36));
    if (i === undefined) return;
    const keyType = r.readInt32BE(p + 36);
    if (keyType === INSTANCE) {
      if (this.first(`i${i}`) && !gone) this.instance(i, r);
      return;
    }
    if (keyType !== LIST) return;
    let slot: xdr.LedgerKeyContractData | xdr.ContractDataEntry;
    if (gone) {
      const k = xdr.LedgerKey.fromXdr(r.subarray(4) as never);
      if (k.type !== "contractData") return;
      slot = k.contractData;
    } else {
      const e = xdr.LedgerEntry.fromXdr(r.subarray(4) as never).data;
      if (e.type !== "contractData") return;
      slot = e.contractData;
    }
    if (String((slot.durability as { name?: string }).name ?? slot.durability) !== PERSISTENT) return;
    const key = scValToNative(slot.key) as unknown[];
    if (key[0] !== "Balance" || typeof key[1] !== "string") return;
    if (!this.first(`c${i}${key[1]}`) || gone) return;
    const val = scValToNative((slot as xdr.ContractDataEntry).val) as bigint | { amount: bigint };
    const amount = typeof val === "bigint" ? val : val.amount;
    if (amount > 0n) this.found[this.list][i]!.set(key[1], amount);
  }

  private instance(i: number, r: Buffer): void {
    const e = xdr.LedgerEntry.fromXdr(r.subarray(4) as never).data;
    if (e.type !== "contractData" || e.contractData.val.type !== "scvContractInstance") return;
    for (const { key, val } of e.contractData.val.instance.storage ?? []) {
      const k = [scValToNative(key)].flat()[0] as unknown;
      if (k === "TotalSupply") this.supply.set(i, scValToNative(val) as bigint);
      if (k === "METADATA") this.decimals.set(i, (scValToNative(val) as { decimals: number }).decimals);
    }
  }

  private offer(r: Buffer, p: number, gone: boolean): void {
    const id = Number(r.readBigInt64BE(p + 36));
    const seen = this.offersSeen[id % 16]!;
    if (seen.has(id)) return;
    seen.add(id);
    if (gone || !this.issuers.some((k) => r.includes(k, p + 44))) return;
    const e = xdr.LedgerEntry.fromXdr(r.subarray(4) as never).data;
    if (e.type !== "offer") return;
    const o = e.offer;
    const token = this.indexOf(assetName(o.buying));
    if (token < 0) return;
    this.bids.push({
      seller: Address.account(r.subarray(p + 4, p + 36) as never).toString(),
      token,
      pays: assetName(o.selling),
      amount: BigInt(o.amount),
      tokensPerUnit: o.price.n / o.price.d,
    });
  }

  private pool(r: Buffer, p: number, gone: boolean): void {
    if (!this.first(`p${text(r, p, p + 32)}`) || gone) return;
    const e = xdr.LedgerEntry.fromXdr(r.subarray(4) as never).data;
    if (e.type !== "liquidityPool" || e.liquidityPool.body.type !== "liquidityPoolConstantProduct") return;
    const c = e.liquidityPool.body.constantProduct;
    this.pools.push({
      id: r.toString("hex", p, p + 32),
      a: assetName(c.params.assetA),
      b: assetName(c.params.assetB),
      reserveA: BigInt(c.reserveA),
      reserveB: BigInt(c.reserveB),
    });
  }

  indexOf(name: string): number {
    return this.watched.findIndex((w) => w.issuer && `${w.code}-${w.issuer}` === name);
  }

  /** Every address with a balance above zero, not counting the issuer. */
  holders(i: number): Map<string, Held> {
    const all = new Map<string, Held>();
    for (const [who, amount] of this.found.live[i]!) all.set(who, { amount, archived: false });
    for (const [who, amount] of this.found.hot[i]!) {
      if (all.has(who)) throw new Error(`${who} is both live and archived`);
      all.set(who, { amount, archived: true });
    }
    return all;
  }
}
