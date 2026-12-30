// What the visitor's wallet does when it opens a pool for a fund of its own, and when it
// sells shares of a fund that somebody else opened. Runs in the browser.

import deployment from "../deployment.json";
import { setDeskCall } from "../lib/calls";
import { BUILT } from "../lib/built";
import { BID_SECS } from "../lib/demo";
import { fundArgs, poolArgs, stateCall, type Chosen, type OwnFund } from "../lib/own";
import { BLEND_USDC, ONE_PRESS, sellNowCall } from "../lib/pool";
import { Address, NETWORK, Operation, Transaction, i128, send, submit, view, type xdr } from "../lib/stellar";
import * as me from "./wallet";

/** How far this browser is with opening its fund, so that a second try goes on from there. */
export interface Making {
  /** The wallet that opens it. */
  by: string;
  name: string;
  shares: string;
  fund?: string;
  /** The pool, and the terms it was made with. */
  pool?: string;
  chosen?: Chosen;
  /** It is on Stub's list and has its first cash. */
  open?: boolean;
}
const MAKING = "stub_own";
const SALE = "stub_own_sale_";

export function making(): Making | null {
  try {
    const m = JSON.parse(localStorage.getItem(MAKING) ?? "null") as Making | null;
    return m && m.by === me.address() ? m : null;
  } catch {
    return null;
  }
}
const keep = (m: Making): void => localStorage.setItem(MAKING, JSON.stringify(m));
export const saleIn = (pool: string): number => Number(localStorage.getItem(SALE + pool));
export const saveSaleIn = (pool: string, id: number): void => localStorage.setItem(SALE + pool, String(id));

/** The test issuer makes shares with this name. */
export async function makeShares(name: string): Promise<string> {
  const old = making();
  if (old?.name === name) return "";
  const r = await me.ask("found", 0, 0, true, undefined, name);
  keep({ by: me.address(), name, shares: r.id! });
  return r.hash!;
}

/** Put one of our contracts on testnet, from the visitor's own wallet. */
async function put(wasm: string, constructorArgs: xdr.ScVal[]): Promise<{ id: string; hash: string }> {
  const key = me.wallet();
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const address = new Address(key.publicKey());
  const wasmHash = Uint8Array.from(wasm.match(/../g)!, (h) => parseInt(h, 16));
  const op = Operation.createCustomContract({ address, wasmHash, salt, constructorArgs });
  for (let i = 0; ; i++) {
    try {
      const r = await send(key, op, { room: true });
      return { id: r.value as string, hash: r.hash };
    } catch (e) {
      // The page was reloaded while this wallet's last transaction was still on its way, and
      // both used the same number. The other one leaves a contract that nobody uses.
      if (i === 4 || !/tx_bad_seq|replaced by another/.test(e instanceof Error ? e.message : "")) throw e;
      await new Promise((done) => setTimeout(done, 3_000));
    }
  }
}
/** The fund. This wallet is the only one that can say what a share is worth, or pay. */
export async function makeFund(): Promise<string> {
  const m = making()!;
  if (m.fund) return "";
  const { id, hash } = await put(BUILT.stated, fundArgs(m.by, m.shares));
  keep({ ...m, fund: id });
  return hash;
}
/** The pool that buys its shares. Its terms can never be changed, so other terms mean another pool. */
export async function makePool(c: Chosen): Promise<string> {
  const m = making()!;
  if (m.pool && m.chosen?.pay === c.pay && m.chosen.share === c.share) return "";
  const { id, hash } = await put(BUILT.discount, poolArgs(m.fund!, c));
  keep({ ...m, pool: id, chosen: c });
  return hash;
}
export async function joinStub(): Promise<string> {
  const m = making()!;
  const { hash } = await me.ask("join", 0, 0, true, undefined, m.pool);
  keep({ ...m, open: true });
  return hash!;
}

// --- for the fund's maker ------------------------------------------------------------

/** Say what a share is worth from now on. */
export const say = async (o: OwnFund, percent: number): Promise<string> => (await me.act(stateCall(o.fund, BigInt(percent) * 100n))).hash;
/** Make the fund pay this many hundredths of a USDC for each share of one sale. */
export async function pay(o: OwnFund, id: number, cents: number): Promise<string> {
  await me.ask("owncash", id, cents, true, undefined, o.pool);
  return (await me.act(setDeskCall(o.fund, id, true, cents * 100))).hash;
}

// --- for somebody who holds its shares -------------------------------------------------

export async function getOwnShares(o: OwnFund): Promise<string> {
  const got = await me.ask("ownshares", 0, 0, true, undefined, o.pool);
  if (!got.xdr) return got.hash ?? "";
  const key = me.wallet();
  const tx = new Transaction(got.xdr, NETWORK);
  if (tx.operations.some((op) => op.source === key.publicKey())) tx.sign(key);
  const r = await submit(tx);
  if (!r.ok) throw new Error("The testnet was busy. Please try again.");
  return r.hash;
}
export const approveOwn = async (o: OwnFund): Promise<string> => (await me.ask("ownapprove", 0, 0, true, undefined, o.pool)).hash!;
/** What the pool pays for one press now. */
export const quote = async (pool: string): Promise<bigint> => BigInt((await view(pool, "quote", i128(ONE_PRESS))) as bigint);
export async function sell(o: OwnFund, least: bigint): Promise<{ id: number; hash: string }> {
  const close = me.serverNow() + BID_SECS;
  const r = await me.act(sellNowCall(o.pool, me.address(), ONE_PRESS, least, close));
  const id = Number(Array.isArray(r.value) ? r.value[0] : r.value);
  saveSaleIn(o.pool, id);
  return { id, hash: r.hash };
}
export const collectStub = (): Promise<string> => me.withdraw(BLEND_USDC);
export const stubWaits = (): Promise<bigint> => me.waiting(BLEND_USDC);
export const contractLink = (id: string): string => `https://stellar.expert/explorer/testnet/contract/${id}`;
export const STUB = deployment.stub;
