// The visitor's own test wallet and the steps they sign. Runs in the browser.
// The key is made here, stays in this browser, and only ever holds test money.
//
// There are two kinds. "instant" is a plain key kept in this browser. "passkey" is a
// smart contract that only the visitor's fingerprint or face can sign for; there the
// key kept here does no more than sign requests to our server.

import deployment from "../deployment.json";
import {
  bidCall,
  listCall,
  offerCall,
  readBest,
  readSale,
  readCredit,
  returnSharesCall,
  saleCall,
  settleCall,
  takeCall,
  withdrawCall,
  type Part,
  type Terms,
} from "../lib/calls";
import { BID_SECS, CUTOFF_SECS, LOWEST, RATE_BPS, SELLER_BPS, SHARES } from "../lib/demo";
import { ownTerms, type Chosen } from "../lib/market";
import { EXPIRES_SECS, askText, markOf, type Ask, type Signed, type StepName } from "../lib/request";
import { M2 } from "../lib/m2";
import { BLEND_USDC, GIFT, ONE_PRESS, cashNow, collectCall, depositCall, leaveCall, readUnits, sellNowCall, type Offer } from "../lib/pool";
import { untilConfirmed } from "../lib/patiently";
import { QUARTERLY } from "../lib/quarterly";
import { Keypair, NETWORK, Transaction, bidTooSoon, balance, sendCall, sendList, submit, type Call } from "../lib/stellar";

export type Kind = "instant" | "passkey";
const KIND = "stub_kind";
let only: Kind | null = null;
export const kind = (): Kind =>
  only ?? (localStorage.getItem(KIND) === "passkey" ? "passkey" : "instant");
/** Use this kind from now on, also after a reload. */
export const use = (k: Kind): void => localStorage.setItem(KIND, k);
/** Use this kind while a page is open. Undone by `null`. */
export const useOnly = (k: Kind | null): void => {
  only = k;
};

/** The two kinds never share anything that is kept. */
type Name = "wallet" | "ticket" | "sale" | "now_sale" | "percent" | "break_sale" | "bought_sale" | "address" | "credential" | "arc_tx";
const at = (n: Name, k: Kind): string => (k === "passkey" ? `stub_passkey_${n}` : `stub_${n}`);
// A step that takes time says which kind it began with, in case the visitor switches.
const kept = (n: Name, k = kind()): string => localStorage.getItem(at(n, k)) ?? "";
const keep = (n: Name, v: string, k = kind()): void => localStorage.setItem(at(n, k), v);
const drop = (k: Kind, ...all: Name[]): void => all.forEach((n) => localStorage.removeItem(at(n, k)));

export function wallet(k = kind()): Keypair {
  const saved = kept("wallet", k);
  if (saved) return Keypair.fromSecret(saved);
  const key = Keypair.random();
  keep("wallet", key.secret(), k);
  return key;
}
/** Something left half-way, by either kind of wallet. That kind is then used again. */
export function resume(what: "sale" | "bought_sale" | "now_sale"): number {
  const now = kind();
  for (const k of [now, now === "instant" ? "passkey" : "instant"] as const) {
    const id = Number(kept(what, k));
    if (id) {
      use(k);
      return id;
    }
  }
  use("instant");
  return 0;
}
/** The visitor's address, if this browser already has a wallet. */
export const address = (): string =>
  kind() === "passkey" ? kept("address") : kept("wallet") ? wallet().publicKey() : "";
/** The address a step needs. The wallet has been made by then. */
const mine = (k = kind()): string => {
  const a = k === "passkey" ? kept("address", k) : wallet(k).publicKey();
  if (!a) throw new Error("Your passkey wallet is not ready. Please start again.");
  return a;
};

export const savedSale = (): number => Number(kept("sale"));
export const savedPercent = (): number => Number(kept("percent") || 100);
export function saveSale(id: number, percent: number): void {
  keep("sale", String(id));
  keep("percent", String(percent));
}
export const forgetSale = (): void => drop(kind(), "sale");
export const nowSale = (): number => Number(kept("now_sale"));
export const saveNow = (id: number): void => (id ? keep("now_sale", String(id)) : drop(kind(), "now_sale"));
export const breakSale = (): number => Number(kept("break_sale"));
export const saveBreakSale = (id: number): void => keep("break_sale", String(id));
export const boughtSale = (): number => Number(kept("bought_sale"));
export const saveBought = (id: number): void => keep("bought_sale", String(id));
export const forgetBought = (): void => drop(kind(), "bought_sale");

/** This wallet is used up, but the visitor's own USDC is on its way to it. */
export class StillComing extends Error {
  constructor() {
    super("Your USDC from Arc is on its way to this test wallet. Finish that bid on the Buy page first.");
  }
}
/** Start with a new wallet, unless that would lose the visitor's own USDC. */
function forgetWallet(k: Kind): void {
  if (kept("arc_tx", k)) throw new StillComing();
  drop(k, "wallet", "ticket", "sale", "now_sale", "break_sale", "bought_sale", "address", "credential");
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
/** Unix seconds, by the server's clock. */
export const serverNow = (): number => Math.floor(Date.now() / 1000) + clock;

/** Ask our server to do one of its own steps. The wallet signs the request. */
export async function ask(
  step: StepName,
  sale = 0,
  percent = 0,
  again = true,
  ticket?: string,
  call?: Signed | string,
  k = kind(),
): Promise<Record<string, string>> {
  const me = wallet(k);
  const expires = Math.floor(Date.now() / 1000) + clock + EXPIRES_SECS;
  const request: Ask = { step, pub: me.publicKey(), sale, percent, expires };
  if (call) request.call = typeof call === "string" ? call : markOf(call);
  const signed = me.sign(new TextEncoder().encode(askText(request)));
  const sig = btoa(String.fromCharCode(...signed));
  const r = await fetch("/api/demo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...request, sig, ticket: ticket ?? kept("ticket", k), signed: typeof call === "string" ? undefined : call }),
    signal: AbortSignal.timeout(60_000),
  });
  const body = (await r.json()) as Record<string, string>;
  if (r.status === 408 && again) {
    clock = Number(body.now) - Math.floor(Date.now() / 1000);
    return ask(step, sale, percent, false, ticket, call, k);
  }
  if (!r.ok) throw new Refused(body.error ?? "Something went wrong. Please try again.", r.status);
  return body;
}

// --- the passkey wallet ---------------------------------------------------------

const load = () => import("./passkey");

/** True if this device can check a fingerprint, a face or a PIN for this page. */
export async function canPasskey(): Promise<boolean> {
  if (!M2 || !window.PublicKeyCredential) return false;
  const can = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
  if (can) void load().catch(() => {}); // so that the prompt comes right after the press
  return can;
}

/** Shown when a prompt needs a fresh press. Set by the page. */
let askToPress: ((go: () => void) => void) | null = null;
export const onPress = (f: typeof askToPress): void => {
  askToPress = f;
};
/**
 * Phones only show a passkey prompt just after a press. If the last one is too long
 * ago, wait for another.
 */
const press = (): Promise<void> => {
  const still = navigator.userActivation?.isActive ?? true;
  return still || !askToPress ? Promise.resolve() : new Promise((go) => askToPress!(go));
};

/** Make the passkey wallet, unless this browser has one. Call it straight from a press. */
export async function makePasskey(): Promise<string> {
  if (kept("address") && kept("ticket")) return "";
  const { make } = await load();
  let hash = "";
  const made = await make(async (signed) => {
    const r = await ask("passkey", 0, 0, true, "", signed);
    hash = r.hash!;
    keep("ticket", r.ticket!);
    return { hash };
  });
  keep("address", made.address);
  keep("credential", made.credential);
  return hash;
}

/** Do one of the visitor's own steps: with the key, or with the passkey. */
export async function act(c: Call): Promise<{ hash: string; value?: unknown }> {
  if (kind() === "instant") {
    // The pool shares its records with everybody: others can make a call cost a little more.
    if (c.fn === "sell_now") return sellAgain(c);
    return c.fn === "list" ? sendList(wallet(), c) : sendCall(wallet(), c, c.contract !== deployment.stub);
  }
  const passkey = await load();
  return passkey.act(
    c,
    kept("credential"),
    async (signed) => {
      const r = await ask("relay", 0, 0, true, undefined, signed);
      return { hash: r.hash!, value: r.value };
    },
    press,
  );
}

const approving: Record<Kind, Promise<string> | null> = { instant: null, passkey: null };
/** Ask the test issuer to approve the holding contract of this wallet's next sale. */
function approve(k: Kind, ticket?: string): Promise<string> {
  const p = ask("approve", 0, 0, true, ticket, undefined, k).then((r) => r.hash!);
  approving[k] = p;
  p.catch(() => {
    if (approving[k] === p) approving[k] = null; // so that the next try asks again
  });
  return p;
}
/** The approval that is already on its way, or a new one if that one failed. */
export async function approved(): Promise<string> {
  const k = kind();
  try {
    return await (approving[k]?.catch(() => approve(k)) ?? approve(k));
  } catch (e) {
    if (e instanceof Refused && e.status === 410) forgetWallet(k);
    throw e;
  }
}

/**
 * Make sure this wallet exists and holds 100 test shares. If it is going to sell,
 * the issuer's approval is asked for at the same time, so it costs no waiting.
 */
export async function getShares(toSell = false): Promise<string> {
  const k = kind();
  const early = M2 && toSell;
  const held = await balance(deployment.shares, mine(k)).catch(() => 0n);
  if (held >= SHARES && kept("ticket", k)) {
    if (early && !approving[k]) void approve(k).catch(() => {});
    return "";
  }
  return setUp(k, "prepare", (ticket) => {
    if (early) void approve(k, ticket).catch(() => {});
  });
}

/** Make sure this wallet exists and holds test cash, and that its test seller has shares. */
export const getCash = (): Promise<string> => setUp(kind(), "ready");
/**
 * The same, for a bid that comes straight after. The testnet is several computers, and the
 * one that answers next may not know the new wallet yet: then the bid would be refused.
 */
export async function getCashToBid(least: bigint): Promise<void> {
  await getCash();
  for (let i = 0; i < 20; i++) {
    const seen = await balance(deployment.cash, mine()).catch(() => 0n);
    if (seen >= least) return;
    await new Promise((done) => setTimeout(done, 750));
  }
  throw new Error("Your test cash has not arrived yet. Please try again.");
}

// --- the lenders' pool ------------------------------------------------------------

/** Make sure this wallet exists, holds 100 test shares, and can be paid in the pool's USDC. */
export async function getReady(toSell: boolean): Promise<string> {
  const k = kind();
  const [shares, usdc] = await Promise.all([
    balance(deployment.shares, mine(k)).catch(() => 0n),
    balance(BLEND_USDC, mine(k)).catch(() => null),
  ]);
  if (shares >= SHARES && usdc !== null && kept("ticket", k)) {
    if (toSell && !approving[k]) void approve(k).catch(() => {});
    return "";
  }
  return setUp(k, "now", (ticket) => {
    if (toSell) void approve(k, ticket).catch(() => {});
  });
}
/**
 * What the seller signs names the sale's number, which the network only hands out when it
 * lands. If somebody else's sale takes that number first, the network refuses this one and
 * nothing moves, so it is safe to sign and send it again.
 */
async function sellAgain(c: Call): Promise<{ hash: string; value?: unknown }> {
  for (let i = 0; ; i++) {
    try {
      return await sendCall(wallet(), c, true);
    } catch (e) {
      if (!(e instanceof Error && /^transaction \w+ failed/.test(e.message))) throw e;
      if (i === 9) throw new Error("Many people are selling at this moment. Nothing moved. Please try again.");
      // One can land in each ledger, about five seconds. Different waits keep people apart.
      await new Promise((done) => setTimeout(done, Math.random() * 5_000));
    }
  }
}
/** Lock the shares, be bought and be paid, in one transaction. */
export async function sellNow(o: Offer): Promise<{ id: number; hash: string }> {
  const close = Math.floor(Date.now() / 1000) + clock + BID_SECS;
  const r = await act(sellNowCall(o.pool, mine(), ONE_PRESS, cashNow(o), close));
  approving[kind()] = null; // it was for this sale
  return { id: Number(Array.isArray(r.value) ? r.value[0] : r.value), hash: r.hash };
}
/** Get test USDC to lend. Waits until it can be seen, because the next step spends it. */
export async function getUsdc(): Promise<string> {
  const { hash } = await ask("gift");
  for (let i = 0; i < 20 && (await balance(BLEND_USDC, mine())) < GIFT; i++) {
    await new Promise((done) => setTimeout(done, 750));
  }
  return hash!;
}
export const lend = async (o: Offer, cash: bigint): Promise<string> => (await act(depositCall(o.pool, mine(), cash))).hash;
export const leave = async (o: Offer, units: bigint, min: bigint): Promise<string> =>
  (await act(leaveCall(o.pool, mine(), units, min))).hash;
/** This wallet's part of the pool. */
export const myUnits = async (o: Offer): Promise<bigint> => (address() ? readUnits(o, address()) : 0n);
/** The pool cashes out what the fund takes now. Anyone may ask for it. */
export const collectForPool = async (pool: string, id: number): Promise<string> => (await act(collectCall(pool, id))).hash;

async function setUp(
  k: Kind,
  step: "prepare" | "ready" | "now",
  started: (ticket?: string) => void = () => {},
): Promise<string> {
  // Another visitor may be using the same setup account: then try a different one.
  for (let i = 0; i < 4; i++) {
    const got = await ask(step, 0, 0, true, undefined, undefined, k).catch((e: unknown) => {
      // This wallet cannot be used any more, so start with a new one.
      if (!(e instanceof Refused) || e.status !== 410 || i > 0) throw e;
      forgetWallet(k);
      if (k === "passkey") throw e; // a new one needs the visitor's device
      return null;
    });
    if (!got) continue;
    if (!got.xdr) {
      // Everything was there already, or our server has sent it.
      started(got.ticket);
      return got.hash ?? "";
    }
    const me = wallet(k);
    const tx = new Transaction(got.xdr, NETWORK);
    // Creating the account is the only case that needs the visitor's signature.
    if (tx.operations.some((o) => o.source === me.publicKey())) tx.sign(me);
    started(got.ticket);
    const r = await submit(tx);
    if (r.ok) {
      keep("ticket", got.ticket!, k);
      return r.hash;
    }
  }
  throw new Error("The testnet was busy. Please try again.");
}

/** The terms of every demo sale, for this wallet, or the ones the seller chose. */
export function terms(fund = deployment.fund, chosen?: Chosen): Terms {
  const now = Math.floor(Date.now() / 1000) + clock;
  return {
    seller: mine(),
    fund,
    shares: deployment.shares,
    cash: deployment.cash,
    count: SHARES,
    lowest: LOWEST,
    rateBps: RATE_BPS,
    sellerBps: SELLER_BPS,
    bidsClose: now + BID_SECS,
    sellerCutoff: now + BID_SECS + CUTOFF_SECS,
    ...(chosen && ownTerms(chosen, now)),
  };
}

export async function list(chosen?: Chosen): Promise<{ id: number; hash: string }> {
  const fund = chosen?.quarterly ? QUARTERLY : deployment.fund;
  const r = await act(listCall(deployment.stub, terms(fund, chosen)));
  approving[kind()] = null; // it was for this sale; the next one has another address
  return { id: Number(r.value), hash: r.hash };
}

export const offer = async (id: number, part: Part, to: string): Promise<string> =>
  (await act(offerCall(deployment.stub, id, part, to))).hash;
/** Take a part. The contract refuses if the numbers are worse than these. */
export const take = async (
  id: number,
  part: Part,
  minShares: bigint,
  owedLimit: bigint,
): Promise<string> =>
  (await act(takeCall(deployment.stub, id, part, minShares, owedLimit))).hash;
export const cashOutClaim = async (id: number, n: bigint, min: bigint): Promise<string> =>
  (await act(settleCall(deployment.stub, id, n, min))).hash;

/** Our test seller lists a sale in USDC, for a bid that comes from another chain. */
export async function offerUsdc(own = false): Promise<{ id: number; hash: string }> {
  const k = kind();
  try {
    const r = await ask(own ? "offerown" : "offerusdc");
    return { id: Number(r.id), hash: r.hash! };
  } catch (e) {
    if (e instanceof Refused && e.status === 410) forgetWallet(k);
    throw e;
  }
}
/** The visitor's own USDC that left Arc and has not been used yet: its transaction there. */
export const onItsWay = (): string => kept("arc_tx");
export const rememberOnArc = (hash: string): void => keep("arc_tx", hash);
export const forgetOnArc = (): void => drop(kind(), "arc_tx");
/** Our test buyer on Arc sends its USDC to this wallet. Gives the transaction on Arc. */
export const fromArc = async (id: number): Promise<string> => (await ask("burn", id)).hash!;
/** Bring USDC that left Arc in this transaction into this wallet. */
export const arrive = async (onArc: string): Promise<string> =>
  onArc ? (await untilConfirmed(() => ask("arrive", 0, 0, true, undefined, onArc))).hash! : "";

/** Bid test cash. Bidding the same again does nothing. */
export async function bid(id: number, cash: bigint): Promise<string> {
  for (let i = 0; ; i++) {
    if (await hasBid(id, cash)) return "";
    try {
      return (await act(bidCall(deployment.stub, id, mine(), cash))).hash;
    } catch (e) {
      // Refused before it was sent, by a testnet computer that is a few seconds behind.
      if (!bidTooSoon(e)) throw e;
      if (i === 3) throw new Error("The testnet does not know this new wallet yet. Please try again in a moment.");
      await new Promise((done) => setTimeout(done, 2_500));
    }
  }
}
async function hasBid(id: number, cash: bigint): Promise<boolean> {
  const top = await readBest(deployment.stub, id);
  return top !== null && top.buyer === mine() && top.cash >= cash;
}
/** This wallet's bid in `money` is the best one on an open sale: its money is in there. */
export async function waitsForSeller(id: number, money: string): Promise<boolean> {
  const [s, best] = await Promise.all([readSale(deployment.stub, id), hasBid(id, 1n)]);
  return best && s?.stage === "open" && s.cash === money;
}

/** Steps that take only the sale number. */
export const signSale = async (
  fn: "accept" | "cancel" | "mark_payable" | "mark_closed",
  id: number,
): Promise<string> => (await act(saleCall(deployment.stub, fn, id))).hash;

/** End an open sale, and bring its shares back to the seller. Two calls, so either may be done already. */
export async function callOff(id: number): Promise<string> {
  const s = await readSale(deployment.stub, id);
  const hash = s?.stage === "open" ? await signSale("cancel", id) : "";
  return (await act(returnSharesCall(deployment.stub, id))).hash || hash;
}

export const waiting = (token = deployment.cash): Promise<bigint> =>
  readCredit(deployment.stub, token, mine());

/** Bring everything the contract holds for the visitor into their wallet. */
export async function withdraw(token = deployment.cash): Promise<string> {
  const call = withdrawCall(deployment.stub, token, mine());
  return (await act(call)).hash;
}
