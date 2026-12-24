// The visitor's own test wallet and the steps they sign. Runs in the browser.
// The key is made here, stays in this browser, and only ever holds test money.

import deployment from "../deployment.json";
import { listCall, readCredit, saleCall, withdrawCall, type Terms } from "../lib/calls";
import { BID_SECS, CUTOFF_SECS, LOWEST, RATE_BPS, SELLER_BPS, SHARES } from "../lib/demo";
import { EXPIRES_SECS, askText, type Ask, type StepName } from "../lib/request";
import { Keypair, NETWORK, Transaction, balance, sendCall, sendList, submit } from "../lib/stellar";

const WALLET = "stub_wallet";
const TICKET = "stub_ticket";
const SALE = "stub_sale";
const PERCENT = "stub_percent";
const BREAK = "stub_break_sale";

export function wallet(): Keypair {
  const saved = localStorage.getItem(WALLET);
  if (saved) return Keypair.fromSecret(saved);
  const key = Keypair.random();
  localStorage.setItem(WALLET, key.secret());
  return key;
}
/** The address, if this browser already has a wallet. */
export const address = (): string =>
  localStorage.getItem(WALLET) ? wallet().publicKey() : "";

export const savedSale = (): number => Number(localStorage.getItem(SALE) ?? 0);
export const savedPercent = (): number => Number(localStorage.getItem(PERCENT) ?? 100);
export function saveSale(id: number, percent: number): void {
  localStorage.setItem(SALE, String(id));
  localStorage.setItem(PERCENT, String(percent));
}
export const forgetSale = (): void => localStorage.removeItem(SALE);
export const breakSale = (): number => Number(localStorage.getItem(BREAK) ?? 0);
export const saveBreakSale = (id: number): void => localStorage.setItem(BREAK, String(id));

function forgetWallet(): void {
  for (const k of [WALLET, TICKET, SALE, BREAK]) localStorage.removeItem(k);
}

class Refused extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Seconds to add to this computer's clock to match the server's. */
let clock = 0;

/** Ask our server to do one of its own steps. The wallet signs the request. */
export async function ask(
  step: StepName,
  sale = 0,
  percent = 0,
  again = true,
): Promise<Record<string, string>> {
  const me = wallet();
  const expires = Math.floor(Date.now() / 1000) + clock + EXPIRES_SECS;
  const request: Ask = { step, pub: me.publicKey(), sale, percent, expires };
  const signed = me.sign(new TextEncoder().encode(askText(request)));
  const sig = btoa(String.fromCharCode(...signed));
  const r = await fetch("/api/demo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...request, sig, ticket: localStorage.getItem(TICKET) ?? "" }),
    signal: AbortSignal.timeout(60_000),
  });
  const body = (await r.json()) as Record<string, string>;
  if (r.status === 408 && again) {
    clock = Number(body.now) - Math.floor(Date.now() / 1000);
    return ask(step, sale, percent, false);
  }
  if (!r.ok) throw new Refused(body.error ?? "Something went wrong. Please try again.", r.status);
  return body;
}

/** Make sure this wallet exists and holds 100 test shares. */
export async function getShares(): Promise<string> {
  const held = await balance(deployment.shares, wallet().publicKey()).catch(() => 0n);
  if (held >= SHARES && localStorage.getItem(TICKET)) return "";
  // Another visitor may be using the same setup account: then try a different one.
  for (let i = 0; i < 4; i++) {
    const got = await ask("prepare").catch((e: unknown) => {
      // This wallet cannot be used any more, so start with a new one.
      if (!(e instanceof Refused) || e.status !== 410 || i > 0) throw e;
      forgetWallet();
      return null;
    });
    if (!got) continue;
    const me = wallet();
    const tx = new Transaction(got.xdr!, NETWORK);
    // Creating the account is the only case that needs the visitor's signature.
    if (tx.operations.some((o) => o.source === me.publicKey())) tx.sign(me);
    const r = await submit(tx);
    if (r.ok) {
      localStorage.setItem(TICKET, got.ticket!);
      return r.hash;
    }
  }
  throw new Error("The testnet was busy. Please try again.");
}

/** The terms of every demo sale, for this wallet. */
export function terms(fund = deployment.fund): Terms {
  const now = Math.floor(Date.now() / 1000) + clock;
  return {
    seller: wallet().publicKey(),
    fund,
    shares: deployment.shares,
    cash: deployment.cash,
    count: SHARES,
    lowest: LOWEST,
    rateBps: RATE_BPS,
    sellerBps: SELLER_BPS,
    bidsClose: now + BID_SECS,
    sellerCutoff: now + BID_SECS + CUTOFF_SECS,
  };
}

export async function list(): Promise<{ id: number; hash: string }> {
  const r = await sendList(wallet(), listCall(deployment.stub, terms()));
  return { id: Number(r.value), hash: r.hash };
}

/** Steps that take only the sale number. */
export const signSale = async (
  fn: "accept" | "mark_payable" | "mark_closed",
  id: number,
): Promise<string> => (await sendCall(wallet(), saleCall(deployment.stub, fn, id))).hash;

export const waiting = (): Promise<bigint> =>
  readCredit(deployment.stub, deployment.cash, wallet().publicKey());

/** Bring everything the contract holds for the visitor into their wallet. */
export async function withdraw(): Promise<string> {
  const me = wallet();
  const call = withdrawCall(deployment.stub, deployment.cash, me.publicKey());
  return (await sendCall(me, call)).hash;
}
