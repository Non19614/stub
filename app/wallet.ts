// The visitor's own test wallet and the steps they sign. Runs in the browser.
// The key is made here, stays in this browser, and only ever holds test money.

import deployment from "../deployment.json";
import {
  bidCall,
  listCall,
  offerCall,
  readBest,
  readCredit,
  saleCall,
  settleCall,
  takeCall,
  withdrawCall,
  type Part,
  type Terms,
} from "../lib/calls";
import { BID_SECS, CUTOFF_SECS, LOWEST, RATE_BPS, SELLER_BPS, SHARES } from "../lib/demo";
import { EXPIRES_SECS, askText, type Ask, type StepName } from "../lib/request";
import { M2 } from "../lib/m2";
import { Keypair, NETWORK, Transaction, balance, sendCall, sendList, submit } from "../lib/stellar";

const WALLET = "stub_wallet";
const TICKET = "stub_ticket";
const SALE = "stub_sale";
const PERCENT = "stub_percent";
const BREAK = "stub_break_sale";
const BOUGHT = "stub_bought_sale";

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

export const boughtSale = (): number => Number(localStorage.getItem(BOUGHT) ?? 0);
export const saveBought = (id: number): void => localStorage.setItem(BOUGHT, String(id));
export const forgetBought = (): void => localStorage.removeItem(BOUGHT);

function forgetWallet(): void {
  for (const k of [WALLET, TICKET, SALE, BREAK, BOUGHT]) localStorage.removeItem(k);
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
  ticket = localStorage.getItem(TICKET) ?? "",
): Promise<Record<string, string>> {
  const me = wallet();
  const expires = Math.floor(Date.now() / 1000) + clock + EXPIRES_SECS;
  const request: Ask = { step, pub: me.publicKey(), sale, percent, expires };
  const signed = me.sign(new TextEncoder().encode(askText(request)));
  const sig = btoa(String.fromCharCode(...signed));
  const r = await fetch("/api/demo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...request, sig, ticket }),
    signal: AbortSignal.timeout(60_000),
  });
  const body = (await r.json()) as Record<string, string>;
  if (r.status === 408 && again) {
    clock = Number(body.now) - Math.floor(Date.now() / 1000);
    return ask(step, sale, percent, false, ticket);
  }
  if (!r.ok) throw new Refused(body.error ?? "Something went wrong. Please try again.", r.status);
  return body;
}

let approving: Promise<string> | null = null;
/** Ask the test issuer to approve the holding contract of this wallet's next sale. */
function approve(ticket?: string): Promise<string> {
  const p = ask("approve", 0, 0, true, ticket).then((r) => r.hash!);
  approving = p;
  p.catch(() => {
    if (approving === p) approving = null; // so that the next try asks again
  });
  return p;
}
/** The approval that is already on its way, or a new one if that one failed. */
export async function approved(): Promise<string> {
  try {
    return await (approving ? approving.catch(() => approve()) : approve());
  } catch (e) {
    if (e instanceof Refused && e.status === 410) forgetWallet();
    throw e;
  }
}

/**
 * Make sure this wallet exists and holds 100 test shares. If it is going to sell,
 * the issuer's approval is asked for at the same time, so it costs no waiting.
 */
export async function getShares(toSell = false): Promise<string> {
  const early = M2 && toSell;
  const held = await balance(deployment.shares, wallet().publicKey()).catch(() => 0n);
  if (held >= SHARES && localStorage.getItem(TICKET)) {
    if (early && !approving) void approve().catch(() => {});
    return "";
  }
  return setUp("prepare", (ticket) => {
    if (early) void approve(ticket).catch(() => {});
  });
}

/** Make sure this wallet exists and holds test cash, and that its test seller has shares. */
export const getCash = (): Promise<string> => setUp("ready");

async function setUp(step: "prepare" | "ready", started: (ticket?: string) => void = () => {}): Promise<string> {
  // Another visitor may be using the same setup account: then try a different one.
  for (let i = 0; i < 4; i++) {
    const got = await ask(step).catch((e: unknown) => {
      // This wallet cannot be used any more, so start with a new one.
      if (!(e instanceof Refused) || e.status !== 410 || i > 0) throw e;
      forgetWallet();
      return null;
    });
    if (!got) continue;
    if (!got.xdr) return ""; // everything was there already
    const me = wallet();
    const tx = new Transaction(got.xdr, NETWORK);
    // Creating the account is the only case that needs the visitor's signature.
    if (tx.operations.some((o) => o.source === me.publicKey())) tx.sign(me);
    started(got.ticket);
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
  approving = null; // it was for this sale; the next one has another address
  return { id: Number(r.value), hash: r.hash };
}

export const offer = async (id: number, part: Part, to: string): Promise<string> =>
  (await sendCall(wallet(), offerCall(deployment.stub, id, part, to))).hash;
/** Take a part. The contract refuses if the numbers are worse than these. */
export const take = async (
  id: number,
  part: Part,
  minShares: bigint,
  owedLimit: bigint,
): Promise<string> =>
  (await sendCall(wallet(), takeCall(deployment.stub, id, part, minShares, owedLimit))).hash;
export const cashOutClaim = async (id: number, n: bigint, min: bigint): Promise<string> =>
  (await sendCall(wallet(), settleCall(deployment.stub, id, n, min))).hash;

/** Bid test cash. Bidding the same again does nothing. */
export async function bid(id: number, cash: bigint): Promise<string> {
  const me = wallet().publicKey();
  const top = await readBest(deployment.stub, id);
  if (top?.buyer === me && top.cash >= cash) return "";
  return (await sendCall(wallet(), bidCall(deployment.stub, id, me, cash))).hash;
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
