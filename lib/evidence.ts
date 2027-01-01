// What `npm run demo -- --record` keeps of a run, and how `npm run judge` reads it with no network.
//
// A transaction's hash is made from everything in it, and its result holds a hash of every event it
// caused. So a record can be checked by itself: change one amount, one address or one event, and a
// hash no longer fits. What a record cannot show by itself is that the ledger has it. That takes the
// network: `npm run judge -- --live`.

import { createHash } from "node:crypto";
import { Transaction } from "@stellar/stellar-sdk";
import { Address, Keypair, NETWORK, RPC_URL, patient, scValToNative, server, xdr } from "./stellar";

export interface SavedTx {
  hash: string;
  ledger: number;
  at: number;
  /** The signed transaction, its result and its events, as Stellar gives them (XDR, base64). */
  envelope: string;
  result: string;
  events: string[];
  /** What the contract gave back. Empty if it refused. */
  value: string;
}
export interface Story {
  at: string;
  issuer: string;
  seller: { ada: string; ben: string };
  thief: string;
  sale: { ada: number; ben: number };
  tx: Record<"adaSells" | "theft" | "fundPays60" | "benSells" | "fundPays100" | "benTakesStub", SavedTx>;
  /** The ledger's own entry for each live contract, which names the code it runs. */
  contracts: Record<string, string>;
}

const sha = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
const hex = (b: Uint8Array): string => Buffer.from(b).toString("hex");

async function ask<T>(method: string, params: object): Promise<T> {
  return patient(async () => {
    const r = await fetch(RPC_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: AbortSignal.timeout(20_000),
    });
    const body = (await r.json()) as { result?: T; error?: { message: string } };
    if (!body.result) throw new Error(body.error?.message ?? `status ${r.status}`);
    return body.result;
  });
}

/** Reads a transaction from testnet, whole. */
export async function saveTx(hash: string): Promise<SavedTx> {
  const r = await ask<{ status: string; ledger: number; createdAt: string; envelopeXdr: string; resultXdr: string; events?: { contractEventsXdr?: string[][] } }>("getTransaction", { hash });
  if (r.status === "NOT_FOUND") throw new Error(`testnet has no transaction ${hash}`);
  const got = await patient(() => server.getTransaction(hash));
  const value = got.status === "SUCCESS" && got.returnValue ? got.returnValue.toXDR("base64") : "";
  return { hash, ledger: r.ledger, at: Number(r.createdAt), envelope: r.envelopeXdr, result: r.resultXdr, events: r.events?.contractEventsXdr?.[0] ?? [], value };
}

const instanceKey = (id: string): string =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({ contract: new Address(id).toScAddress(), key: xdr.ScVal.scvLedgerKeyContractInstance(), durability: xdr.ContractDataDurability.persistent }),
  ).toXDR("base64");

/** The ledger's entry for each contract. */
export async function saveContracts(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const id of ids) {
    const r = await ask<{ entries?: { xdr: string }[] }>("getLedgerEntries", { keys: [instanceKey(id)] });
    if (!r.entries?.[0]) throw new Error(`testnet has no contract ${id}`);
    out[id] = r.entries[0].xdr;
  }
  return out;
}

/** The hash of the code that a contract runs, from its entry. Throws if the entry is of another contract. */
export function codeOf(id: string, entry: string): string {
  const e = xdr.LedgerEntryData.fromXDR(entry, "base64");
  if (e.type !== "contractData") throw new Error(`${id}: not a contract's entry`);
  const { contract, val } = e.contractData;
  if (Address.fromScAddress(contract).toString() !== id) throw new Error(`${id}: the entry is of another contract`);
  if (val.type !== "scvContractInstance" || val.instance.executable.type !== "contractExecutableWasm") throw new Error(`${id}: runs no code of its own`);
  return hex(val.instance.executable.wasmHash.value);
}

export interface Move {
  from: string;
  to: string;
  asset: string;
  amount: bigint;
}
export interface Read {
  ok: boolean;
  source: string;
  moves: Move[];
}

/**
 * Takes a saved transaction apart, and throws if anything in it does not fit: the hash is made again
 * from the whole transaction, the sender's signature is checked, and the events are checked against
 * the hash that the result holds.
 */
export function readTx(s: SavedTx): Read {
  const tx = new Transaction(s.envelope, NETWORK);
  const made = tx.hash();
  if (hex(made) !== s.hash) throw new Error(`the transaction's contents hash to ${hex(made).slice(0, 12)}…, not ${s.hash.slice(0, 12)}…`);
  const key = Keypair.fromPublicKey(tx.source);
  if (!tx.signatures.some((g) => key.verify(made, g.signature.value))) throw new Error(`it is not signed by ${tx.source}`);
  const r = xdr.TransactionResult.fromXDR(s.result, "base64").result;
  const ok = r.type === "txSuccess";
  const events = s.events.map((e) => xdr.ContractEvent.fromXDR(e, "base64"));
  if (ok && r.results[0]?.type === "opInner" && r.results[0].tr.type === "invokeHostFunction") {
    const done = r.results[0].tr.invokeHostFunctionResult;
    if (done.type !== "invokeHostFunctionSuccess") throw new Error("the call did not succeed");
    // The result holds one hash of what the call gave back and of all its events.
    const preimage = new xdr.InvokeHostFunctionSuccessPreImage({ returnValue: xdr.ScVal.fromXDR(s.value, "base64"), events });
    if (sha(preimage.toXDR()) !== hex(done.success.value)) throw new Error("its events are not the ones that its result names");
  }
  return { ok, source: tx.source, moves: ok ? events.flatMap(moveIn) : [] };
}

/** A payment, if this event is one. */
function moveIn(e: xdr.ContractEvent): Move[] {
  const topics = e.body.v0.topics.map((t) => scValToNative(t) as unknown);
  if (topics[0] !== "transfer" || topics.length !== 4) return [];
  const data = scValToNative(e.body.v0.data) as bigint | { amount: bigint };
  const [, from, to, asset] = topics as string[];
  return [{ from: from!, to: to!, asset: asset!, amount: typeof data === "bigint" ? data : data.amount }];
}
/** How much of an asset reached `who`, less what left. */
export const gained = (r: Read, who: string, code: string): bigint =>
  r.moves.filter((m) => m.asset.startsWith(`${code}:`)).reduce((n, m) => n + (m.to === who ? m.amount : 0n) - (m.from === who ? m.amount : 0n), 0n);
