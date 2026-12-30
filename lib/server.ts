// The server's side of the demo: ONLY the issuer's, the test fund's and the test
// buyers' actions. The visitor signs their own steps in the browser, and signs
// every request made here, so nobody can ask on somebody else's behalf.

import "server-only";
import { timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import deployment from "../deployment.json";
import {
  allowCall,
  bidCall,
  listCall,
  mayHold,
  readBest,
  readNextHolder,
  readOwed,
  readSale,
  saleCall,
  setDeskCall,
  settleCall,
  transferCall,
  type SaleView,
} from "./calls";
import { M2 } from "./m2";
import {
  BIDS,
  BID_SECS,
  BUYER_CASH,
  CASH_CODE,
  CUTOFF_SECS,
  LOWEST,
  MAX_RUNS,
  PAYOUTS,
  STUCK_PAYOUTS,
  RATE_BPS,
  SELLER_BPS,
  SHARES,
  SHARE_CODE,
} from "./demo";
import { openSaleOf } from "./live";
import { arcBalance, attested, burn } from "./arc";
import { FORWARDER, readMessage } from "./cctp";
import { ARC_BID, ARC_LOWEST, FROM_ARC, HAS_ARC, TUSD, USDC, USDC_ISSUER, type Money } from "./money";
import { BLEND_USDC, BLEND_USDC_ISSUER, GIFT, HAS_POOL, MAX_GIFTS, OFFERS, ONE_PRESS, STUCK, offerOf } from "./pool";
import { POOL_SIZE, buyerKey, houseKey, issuerKey, lenderKey, poolKey, senderFor, sign } from "./keys";
import { isQuarterly, readRoom } from "./quarterly";
import { NotPaidFor, newWallet, paidCall } from "./passkey-wallet";
import { EXPIRES_SECS, STEPS, WITH_TEXT, askText, markOf, type Ask, type Signed } from "./request";
import {
  Address,
  Asset,
  Keypair,
  NETWORK,
  Operation,
  StrKey,
  TransactionBuilder,
  accountExists,
  accountsOf,
  balance,
  callOp,
  getAccount,
  patient,
  permitOnce,
  scValToNative,
  send,
  sendCall,
  sendList,
  server,
  signNeeded,
  simulateOp,
  type Call,
  type Op,
  type RealResult,
  xdr,
} from "./stellar";

/** A message that is safe and useful to show the visitor. */
export class Refusal extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

// --- who is asking ------------------------------------------------------------

const same = (a: string, b: string): boolean => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Check the wallet's signature over the whole request before anything else. */
export function readAsk(body: Record<string, unknown>): Ask {
  const { step, pub, sale, percent, expires, sig, signed } = body;
  const known = (STEPS as readonly unknown[]).includes(step);
  const whole = [sale, percent, expires].every((n) => Number.isSafeInteger(n) && Number(n) >= 0);
  if (!known || !whole || typeof pub !== "string" || typeof sig !== "string") {
    throw new Refusal("This request is not signed by your wallet.", 401);
  }
  const ask = { step, pub, sale, percent, expires } as Ask;
  // A call that is sent along is part of what was signed, so it cannot be swapped.
  if (step === "passkey" || step === "relay") ask.call = markOf((signed ?? {}) as Signed);
  if (WITH_TEXT.includes(step as Ask["step"])) ask.call = String(body.call).slice(0, 100);
  const good =
    StrKey.isValidEd25519PublicKey(pub) &&
    Keypair.fromPublicKey(pub).verify(Buffer.from(askText(ask)), Buffer.from(sig, "base64"));
  if (!good) throw new Refusal("This request is not signed by your wallet.", 401);
  const now = Date.now() / 1000;
  if (ask.expires < now || ask.expires > now + EXPIRES_SECS + 5) {
    throw new Refusal("This request has expired.", 408);
  }
  return ask;
}

// --- a place for each new visitor ---------------------------------------------
//
// Every network address has a fixed number of places a day. A place IS a testnet
// account (the visitor's sender), and an account can only be created once, so
// the ledger itself holds the count: shared by every server, and not reset by
// clearing cookies or changing wallets.

const PER_ADDRESS = Math.min(200, Number(process.env.NEW_VISITORS_PER_ADDRESS ?? 60));

/** Refuse things that are taken, as far as this server instance knows. */
function holder(ms: number) {
  const until = new Map<string, number>();
  return {
    free: (k: string): boolean => (until.get(k) ?? 0) < Date.now(),
    take: (k: string): void => {
      for (const [old, t] of until) if (t < Date.now()) until.delete(old);
      until.set(k, Date.now() + ms);
    },
  };
}
const places = holder(20_000);
const payers = holder(20_000);
const pick = <T>(from: T[]): T => from[Math.floor(Math.random() * from.length)]!;

/** One IPv6 household has millions of addresses, so count its /64 as one. */
const network = (ip: string): string =>
  ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;

async function newPlace(ip: string): Promise<string> {
  const day = new Date().toISOString().slice(0, 10);
  // A keyed hash, so no address is ever stored or shown.
  const who = sign(`address:${day}:${network(ip)}`).slice(0, 16);
  const all = Array.from({ length: PER_ADDRESS }, (_, i) => `${day}:${who}:${i}`);
  const made = await accountsOf(all.map((p) => senderFor(p).publicKey()));
  const left = all.filter((p) => !made.has(senderFor(p).publicKey()));
  if (left.length === 0) {
    throw new Refusal(
      "Your network has used its new test wallets for today. Please come back tomorrow.",
      429,
    );
  }
  const free = left.filter(places.free);
  const place = pick(free.length ? free : left);
  places.take(place);
  return place;
}

/**
 * Ties a place to one wallet, so the server needs no memory of its own. A passkey
 * wallet is a contract and cannot sign requests, so its ticket ties it to the key
 * in the browser that made it.
 */
const ticketFor = (pub: string, place: string, passkey = ""): string =>
  passkey
    ? `${place}.${sign(`ticket:${pub}:${place}:${passkey}`)}.${passkey}`
    : `${place}.${sign(`ticket:${pub}:${place}`)}`;

export interface Who {
  sender: Keypair;
  place: string;
  /** The visitor's address on the ledger: their key, or their passkey wallet. */
  address: string;
  passkey: boolean;
}
export function whoIs(pub: string, ticket: unknown): Who {
  const [place = "", tag = "", passkey = ""] = String(ticket ?? "").split(".");
  if (!same(tag, sign(passkey ? `ticket:${pub}:${place}:${passkey}` : `ticket:${pub}:${place}`))) {
    throw new Refusal("Your test session has ended. Please start again.", 410);
  }
  return { sender: senderFor(place), place, address: passkey || pub, passkey: passkey !== "" };
}

/** The sender's number goes up by one for each step it pays for. */
export async function mustHaveRuns(sender: Keypair, steps: number): Promise<void> {
  const used = BigInt((await getAccount(sender.publicKey())).sequenceNumber()) & 0xffffffffn;
  if (used >= BigInt(steps)) {
    throw new Refusal("This test wallet has used its runs. Please start again.", 410);
  }
}

/** An account of ours to pay with, not used in the last 20 seconds if possible. */
export function freePayer(): Keypair {
  const all = Array.from({ length: POOL_SIZE }, (_, i) => String(i));
  const free = all.filter(payers.free);
  const n = pick(free.length ? free : all);
  payers.take(n);
  return poolKey(Number(n));
}

// --- steps --------------------------------------------------------------------

/** `actor` authorises the call; the visitor's own sender account sends and pays. */
function sendFor(sender: Keypair, actor: Keypair, c: Call): Promise<RealResult> {
  return send(sender, callOp(c, undefined, actor.publicKey()), { signers: [sender, actor] });
}

/**
 * Give a visitor who sells 100 test shares, or one who buys 100 TUSD. For a new
 * visitor this also creates their account, which needs their signature: the
 * transaction is returned half-signed and the browser signs and sends it.
 *
 * A visitor who buys also gets a test seller: their own sender account, which no
 * other visitor uses, so two visitors' sales never wait for each other.
 */
export async function prepare(
  pub: string,
  ip: string,
  ticket: unknown,
  buys = false,
  /** They sell to the lenders' pool, so they need to be able to hold its USDC. */
  toPool = false,
): Promise<{ xdr: string; ticket: string; hash?: string }> {
  const issuer = issuerKey();
  const from = issuer.publicKey();
  const shares = new Asset(SHARE_CODE, from);
  const cash = new Asset(CASH_CODE, from);
  const amount = (SHARES / 10_000_000n).toString();
  const pay = (destination: string, asset: Asset): Op =>
    Operation.payment({ source: from, destination, asset, amount });
  const admit = (who: string): Op[] =>
    [shares, cash].flatMap((asset) => [
      Operation.changeTrust({ asset, source: who }),
      Operation.setTrustLineFlags({ source: from, trustor: who, asset, flags: { authorized: true } }),
    ]);

  // A passkey wallet always comes from "passkey", so it has a ticket already.
  if (String(ticket).split(".")[2]) return refill(whoIs(pub, ticket), String(ticket), buys, admit, pay);

  const usdc = new Asset("USDC", USDC_ISSUER);
  const blendUsdc = new Asset("USDC", BLEND_USDC_ISSUER);
  const known = await accountExists(pub);
  let place = "";
  let payer: Keypair;
  let seller: Keypair | null = null;
  let ops: Op[];
  if (known) {
    payer = whoIs(pub, ticket).sender;
    await mustHaveRuns(payer, MAX_RUNS * 5); // five steps to a run
    ops = buys || toPool ? [] : [pay(pub, shares)];
    if (toPool) {
      const [mine, can] = await Promise.all([balance(deployment.shares, pub), canHold(BLEND_USDC, pub)]);
      if (!can) ops.push(Operation.changeTrust({ asset: blendUsdc, source: pub }));
      if (mine < SHARES) ops.push(pay(pub, shares));
      if (ops.length === 0) return { xdr: "", ticket: String(ticket) };
    }
    if (buys) {
      seller = payer;
      const who = payer.publicKey();
      const [mine, theirs, may, usdcMine, usdcTheirs] = await Promise.all([
        balance(deployment.cash, pub),
        balance(deployment.shares, who).catch(() => 0n), // no trustline yet
        mayHold(deployment.shares, who).catch(() => false),
        canHoldUsdc(pub),
        canHoldUsdc(who),
      ]);
      if (!may) ops.push(...admit(who));
      if (!usdcMine) ops.push(Operation.changeTrust({ asset: usdc, source: pub }));
      if (!usdcTheirs) ops.push(Operation.changeTrust({ asset: usdc, source: who }));
      if (theirs < SHARES) ops.push(pay(who, shares));
      if (mine < BUYER_CASH) ops.push(pay(pub, cash));
      if (ops.length === 0) return { xdr: "", ticket: String(ticket) };
    }
  } else {
    const holder = M2 && !buys ? readNextHolder(deployment.stub, pub) : null;
    holder?.catch(() => {}); // if no place is found, nobody waits for this
    place = await newPlace(ip);
    // Start the first sale's approval now, so that nobody has to wait for it.
    if (holder) {
      const first = holder.then((h) => approve(h, place, 0));
      after(() => first.catch(() => {})); // the page asks again if this fails
    }
    payer = freePayer();
    const own = senderFor(place);
    const sender = own.publicKey();
    if (buys) seller = own;
    ops = [
      Operation.createAccount({ destination: pub, startingBalance: "20" }),
      Operation.createAccount({ destination: sender, startingBalance: "20" }),
      ...admit(pub),
      ...(HAS_POOL ? [Operation.changeTrust({ asset: blendUsdc, source: pub })] : []),
      ...(buys
        ? [
            ...admit(sender),
            ...(HAS_ARC ? [pub, sender].map((source) => Operation.changeTrust({ asset: usdc, source })) : []),
            pay(sender, shares),
            pay(pub, cash),
          ]
        : [pay(pub, shares)]),
    ];
  }
  let b = new TransactionBuilder(await getAccount(payer.publicKey()), {
    fee: "10000",
    networkPassphrase: NETWORK,
  });
  for (const op of ops) b = b.addOperation(op);
  const tx = b.setTimeout(60).build();
  signNeeded(tx, [payer, issuer, ...(seller ? [seller] : [])]);
  return { xdr: tx.toXDR(), ticket: known ? String(ticket) : ticketFor(pub, place) };
}

/** An ordinary account must first say that it accepts USDC. */
export const canHold = (token: string, who: string): Promise<boolean> => balance(token, who).then(() => true, () => false);
const canHoldUsdc = async (who: string): Promise<boolean> => !HAS_ARC || canHold(USDC, who);

/** Give a passkey wallet what the next run needs. Everything is sent from here. */
async function refill(
  w: Who,
  ticket: string,
  buys: boolean,
  admit: (who: string) => Op[],
  pay: (to: string, asset: Asset) => Op,
): Promise<{ xdr: string; ticket: string; hash: string }> {
  await mustHaveRuns(w.sender, PASSKEY_STEPS);
  const { shares, cash } = deployment;
  const issuer = issuerKey();
  const own = w.sender.publicKey();
  const token = buys ? cash : shares;
  const need = buys ? BUYER_CASH : SHARES;
  const may = await Promise.all([mayHold(shares, w.address), mayHold(cash, w.address)]);
  if (!may.every(Boolean)) await approve(w.address, w.place, "wallet");
  // The passkey wallet's part, paid by the pool, and the test seller's, by itself.
  const gift = async (): Promise<string> => {
    if ((await balance(token, w.address)) >= need) return "";
    const give = transferCall(token, issuer.publicKey(), w.address, need);
    return (await sendFor(freePayer(), issuer, give)).hash;
  };
  const seller = async (): Promise<void> => {
    if (!buys) return;
    const [has, admitted, usdc] = await Promise.all([
      balance(shares, own).catch(() => 0n), // no trustline yet
      mayHold(shares, own).catch(() => false),
      canHoldUsdc(own),
    ]);
    const ops = [
      ...(admitted ? [] : admit(own)),
      ...(usdc ? [] : [Operation.changeTrust({ asset: new Asset("USDC", USDC_ISSUER), source: own })]),
      ...(has < SHARES ? [pay(own, new Asset(SHARE_CODE, issuer.publicKey()))] : []),
    ];
    if (ops.length) await send(w.sender, ops, { signers: [w.sender, issuer], soroban: false });
  };
  const [hash] = await Promise.all([gift(), seller()]);
  return { xdr: "", ticket, hash };
}

/** Steps we pay for one passkey wallet: its own calls count as well as ours. */
const PASSKEY_STEPS = MAX_RUNS * 7;

/** What our server will pay for is decided in passkey-wallet.ts. */
function checked<T>(look: () => T): T {
  try {
    return look();
  } catch (e) {
    if (!(e instanceof NotPaidFor)) throw e;
    throw new Refusal(`Our server does not pay for that: ${e.message}.`, 403);
  }
}

/** Make a passkey wallet. The visitor's device made the key; we only pay. */
export async function makeWallet(
  ask: Ask,
  signed: unknown,
  ip: string,
): Promise<{ hash: string; address: string; ticket: string }> {
  const { address, func, auth } = checked(() => newWallet(signed));
  const place = await newPlace(ip);
  const sender = senderFor(place).publicKey();
  const open = Operation.createAccount({ destination: sender, startingBalance: "20" });
  // The issuer's approvals can start now. "ready" and "prepare" wait for them.
  const early = Promise.all([
    approve(address, place, "wallet"),
    M2 ? readNextHolder(deployment.stub, address).then((h) => approve(h, place, 0)) : "",
  ]);
  after(() => early.catch(() => {})); // both are asked for again if they fail
  const [made] = await Promise.all([
    send(freePayer(), Operation.invokeHostFunction({ func, auth })),
    send(freePayer(), open, { soroban: false }),
  ]);
  return { hash: made.hash, address, ticket: ticketFor(ask.pub, place, address) };
}

/** Send and pay for a call that the visitor's passkey wallet has signed. */
export async function relay(ask: Ask, ticket: unknown, signed: unknown): Promise<{ hash: string; value: string }> {
  const w = whoIs(ask.pub, ticket);
  if (!w.passkey) throw new Refusal("Only a passkey wallet needs this.", 403);
  const { fn, onPool, func, auth } = checked(() => paidCall(signed, deployment.stub, w.address, OFFERS.map((o) => o.pool)));
  await mustHaveRuns(w.sender, PASSKEY_STEPS);
  const op = Operation.invokeHostFunction({ func, auth });
  if (auth.length === 0) {
    // Left empty, the network's tools would fill in OUR permission if one were needed.
    const { result } = await simulateOp(w.sender.publicKey(), op);
    if (result?.auth.length) throw new Refusal("Our server does not pay for that.", 403);
  }
  const r =
    fn === "list"
      ? await sendList(w.sender, { contract: deployment.stub, fn, args: [] }, 15, op)
      : await send(w.sender, op, { room: onPool });
  // The pool answers with the sale's number and what it paid.
  return { hash: r.hash, value: String((Array.isArray(r.value) ? r.value[0] : r.value) ?? "") };
}

/** Test USDC for a visitor who lends, from our own test lender. A few times for each test wallet. */
export async function giveUsdc(ask: Ask, ticket: unknown): Promise<string> {
  if (!HAS_POOL) throw new Refusal("This site has no lenders' pool.", 404);
  const { address, place } = whoIs(ask.pub, ticket);
  if ((await balance(BLEND_USDC, address)) >= GIFT) return "";
  const from = lenderKey();
  if ((await balance(BLEND_USDC, from.publicKey())) < GIFT) {
    throw new Refusal("Our test lender is out of test USDC. More is on its way: please try again in a minute.", 503);
  }
  const call = transferCall(BLEND_USDC, from.publicKey(), address, GIFT);
  // The ledger takes each number once, so this place is good for so many gifts and no more.
  for (let n = 0; n < MAX_GIFTS; n++) {
    const number = Buffer.from(sign(`gift:${place}:${n}`), "base64url").readBigInt64BE();
    try {
      return (await send(freePayer(), callOp(call, [await permitOnce(from, call, number, PERMIT_LEDGERS)]))).hash;
    } catch (e) {
      if (n === MAX_GIFTS - 1 && !/exist|nonce/i.test(e instanceof Error ? e.message : "")) throw e;
    }
  }
  throw new Refusal("This test wallet has had its test USDC. Please start again.", 410);
}

/** How many sales a wallet has listed, from the contract's own storage. */
export async function listed(pub: string): Promise<number> {
  const key = xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(deployment.stub).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Count"), new Address(pub).toScVal()]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
  const [e] = (await patient(() => server.getLedgerEntries(key))).entries;
  return e?.val.type === "contractData" ? Number(scValToNative(e.val.contractData.val)) : 0;
}

/** About 30 days. The ledger remembers a used permission for this long. */
export const PERMIT_LEDGERS = 500_000;

/** Approvals on their way, by holding contract and token, as far as this server knows. */
const onTheWay = new Map<string, Promise<string>>();

/**
 * The issuer approves the holding contract of the visitor's next sale, before it
 * exists: once for the shares and, for our test cash, once for that.
 *
 * The issuer's permission carries a number made from the visitor's place, the
 * number of their sale and the try, and the ledger takes each number once. So a
 * place is good for a fixed number of approvals, whichever wallet or server is used.
 */
export function approve(holder: string, place: string, n: number | string, tokens = [deployment.shares, deployment.cash]): Promise<string> {
  const key = `${holder}:${tokens[0]}`;
  const going = onTheWay.get(key);
  if (going) return going;
  const one = async (token: string): Promise<string> => {
    const call = allowCall(token, holder, true);
    for (let i = 0; ; i++) {
      try {
        const number = Buffer.from(sign(`approve:${place}:${n}:${token}:${i}`), "base64url");
        const permit = await permitOnce(
          issuerKey(),
          call,
          number.readBigInt64BE(),
          PERMIT_LEDGERS,
        );
        return (await send(freePayer(), callOp(call, [permit]))).hash;
      } catch (e) {
        // Done by another of our servers, or another visitor used the same payer.
        if (await mayHold(token, holder)) return "";
        if (i >= 2) throw e;
      }
    }
  };
  const all = Promise.all(tokens.map(one)).then(([hash]) => hash!);
  onTheWay.set(key, all);
  all.catch(() => {}).finally(() => onTheWay.delete(key));
  return all;
}

/** The visitor asks for the approval, which is usually on its way already. */
export async function approveHolder(ask: Ask, ticket: unknown): Promise<string> {
  if (!M2) return "";
  const { address, place } = whoIs(ask.pub, ticket); // throws unless this ticket is this wallet's
  const { stub, shares, cash } = deployment;
  const [holder, n] = await Promise.all([readNextHolder(stub, address), listed(address)]);
  const going = onTheWay.get(`${holder}:${shares}`);
  if (going) return going;
  if (n >= MAX_RUNS) {
    throw new Refusal("This test wallet has used its runs. Please start again.", 410);
  }
  const have = await Promise.all([mayHold(shares, holder), mayHold(cash, holder)]);
  return have.every(Boolean) ? "" : approve(holder, place, n);
}

/** The visitor's own sale. With `tester`, also one listed for them by their test seller. */
async function ownSale(ask: Ask, mine: string, tester = ""): Promise<SaleView> {
  const s = ask.sale > 0 ? await readSale(deployment.stub, ask.sale) : null;
  if (!s) throw new Refusal("There is no such sale.", 404);
  if (s.seller !== mine && s.seller !== tester) throw new Refusal("That sale is not yours.", 403);
  const demo =
    [TUSD, FROM_ARC].some((m) => m.fund && s.fund === m.fund && s.count === m.shares) ||
    (isQuarterly(s.fund) && s.count === SHARES) ||
    (s.fund === STUCK.fund && offerOf(s.claim)?.kind === "stuck" && s.count === ONE_PRESS);
  if (!demo) throw new Refusal("Not a demo sale.");
  return s;
}

/** Test buyer 1 or 2 bids. Asking twice does nothing the second time. */
export async function bid(ask: Ask, ticket: unknown, n: 1 | 2): Promise<string> {
  const { sender, address } = whoIs(ask.pub, ticket);
  const amount = BIDS[n - 1]!;
  const [s, best] = await Promise.all([ownSale(ask, address), readBest(deployment.stub, ask.sale)]);
  if (best && best.cash >= amount) return "";
  if (s.stage !== "open") throw new Refusal("This sale is no longer open.");
  const buyer = buyerKey(n);
  const call = bidCall(deployment.stub, ask.sale, buyer.publicKey(), amount);
  return (await sendFor(sender, buyer, call)).hash;
}

/** The visitor opens or shuts the test fund, for their own sale only. */
export async function setFund(ask: Ask, ticket: unknown, open: boolean): Promise<string> {
  const { sender, address } = whoIs(ask.pub, ticket);
  const s = await ownSale(ask, address, sender.publicKey());
  const payouts: readonly number[] = s.fund === STUCK.fund ? STUCK_PAYOUTS : PAYOUTS;
  if (!payouts.includes(ask.percent)) throw new Refusal("Not a demo payout.");
  if (s.stage !== "sold") throw new Refusal("This sale is not waiting for the fund.");
  if (isQuarterly(s.fund)) throw new Refusal("Nobody can open this fund. Its clock does.");
  const desk = setDeskCall(s.fund, ask.sale, open, ask.percent * 100);
  return (await sendFor(sender, issuerKey(), desk)).hash;
}

/** Only the buyer can cash out at this point, so our test buyer does. */
export async function cashOut(ask: Ask, ticket: unknown): Promise<string> {
  const { sender, address } = whoIs(ask.pub, ticket);
  const [s, owed] = await Promise.all([
    ownSale(ask, address),
    readOwed(deployment.stub, ask.sale).catch(() => null), // only a sold sale has this
  ]);
  if (s.stage === "done") return "";
  if (s.stage !== "sold") throw new Refusal("This sale has not been sold.");
  if (s.claim && s.claim !== buyerKey(2).publicKey()) {
    throw new Refusal("Somebody else outbid our test buyer. Only they can cash out.", 409);
  }
  const there = owed?.shares ?? s.left; // the issuer may have taken some
  const room = isQuarterly(s.fund) ? await readRoom(s.fund, s.holder) : there;
  const n = room < there ? room : there;
  if (n === 0n) throw new Refusal("The fund is not buying right now. Please wait for its next window.", 409);
  const min = (n * BigInt(ask.percent)) / 100n;
  const call = settleCall(deployment.stub, ask.sale, n, min > 0n ? min : 1n);
  return (await sendFor(sender, buyerKey(2), call)).hash;
}

// --- for a visitor who buys ----------------------------------------------------

/** The visitor's test seller lists 100 shares. Asking twice gives the same sale. */
export async function offerSale(
  ask: Ask,
  ticket: unknown,
  cur: Money = TUSD,
  /** The visitor pays from Arc with their own USDC, so ours is not needed. */
  own = false,
): Promise<{ hash: string; id: string }> {
  const { sender: seller, address, place } = whoIs(ask.pub, ticket);
  if (!M2) throw new Refusal("Buying needs the second contract.");
  const who = seller.publicKey();
  const { stub, shares, cash } = deployment;
  if (cur === FROM_ARC) await mustHaveUsdc(!own);
  const waiting = await openSaleOf(stub, who, cur.token);
  const top = waiting ? await readBest(stub, waiting) : null;
  // If a stranger has bid on it, leave it to them and list another.
  if (waiting && (!top || top.buyer === address)) return { hash: "", id: String(waiting) };
  const [holder, n] = await Promise.all([readNextHolder(stub, who), listed(who)]);
  // Fewer when our test buyer on Arc pays: each one spends some of what it has.
  if (n >= (cur === FROM_ARC && !own ? ARC_RUNS : MAX_RUNS)) {
    throw new Refusal("This test wallet has used its runs. Please start again.", 410);
  }
  const have = await Promise.all([mayHold(shares, holder), mayHold(cash, holder)]);
  // "s" keeps these permissions apart from those for the visitor's own sales.
  if (!have.every(Boolean)) await approve(holder, place, `s${n}`);
  const now = Math.floor(Date.now() / 1000);
  const r = await sendList(
    seller,
    listCall(stub, {
      seller: who,
      fund: cur.fund,
      shares,
      cash: cur.token,
      count: cur.shares,
      lowest: cur === FROM_ARC ? ARC_LOWEST : LOWEST,
      rateBps: RATE_BPS,
      sellerBps: SELLER_BPS,
      bidsClose: now + BID_SECS,
      sellerCutoff: now + BID_SECS + CUTOFF_SECS,
    }),
  );
  return { hash: r.hash, id: String(r.value) };
}

/** The visitor's own test seller, or the one of the Market page, accepts: only while this visitor's bid is the best one. */
export async function acceptSale(ask: Ask, ticket: unknown): Promise<string> {
  const { sender, address } = whoIs(ask.pub, ticket);
  const [s, best] = await Promise.all([
    readSale(deployment.stub, ask.sale),
    readBest(deployment.stub, ask.sale),
  ]);
  if (!s) throw new Refusal("There is no such sale.", 404);
  const seller = [sender, houseKey()].find((k) => k.publicKey() === s.seller);
  if (!seller) throw new Refusal("That sale is not from your test seller.", 403);
  if (s.stage === "sold" && s.claim === address) return "";
  if (s.stage !== "open") throw new Refusal("This sale is no longer open.");
  if (best?.buyer !== address) throw new Refusal("Your bid is not the best one.", 409);
  const { hash } = await sendCall(seller, saleCall(deployment.stub, "accept", ask.sale));
  if (s.cash === USDC) after(() => giveBack(seller, best.cash).catch(() => {}));
  return hash;
}

// --- a bid from another chain ---------------------------------------------------

/** Sales one place may start before we stop spending USDC on it. */
const ARC_RUNS = 3;
/** Arc counts USDC in 6 decimals, Stellar in 7. */
const ARC_AMOUNT = ARC_BID / 10n;
/** Leave some for Arc's own fees, which are paid in USDC as well. */
const ARC_SPARE = 20_000n;

/** Say so before the visitor starts, not half-way. */
async function mustHaveUsdc(ours = true): Promise<void> {
  if (!HAS_ARC) throw new Refusal("This site has no USDC test fund.", 404);
  const [abroad, fund] = await Promise.all([ours ? arcBalance() : null, balance(USDC, FROM_ARC.fund)]);
  if (fund < FROM_ARC.shares) {
    throw new Refusal("Our USDC test fund is empty for now. The other bids still work.", 503);
  }
  if (abroad !== null && abroad < ARC_AMOUNT + ARC_SPARE) {
    throw new Refusal("Our test buyer on Arc has run out of test USDC. The other bids still work.", 503);
  }
}

/** The test seller's USDC goes back to the test fund, so that it lasts. */
async function giveBack(seller: Keypair, amount: bigint): Promise<void> {
  await sendFor(freePayer(), seller, transferCall(USDC, seller.publicKey(), FROM_ARC.fund, amount));
}

/** Purchases our Arc buyer has already paid for, as far as this server knows. */
const paidOnArc = new Map<number, Promise<string>>();

/** Our test buyer on Arc sends USDC to the visitor's wallet, for this one sale. */
export async function sendFromArc(ask: Ask, ticket: unknown): Promise<string> {
  const { sender, address } = whoIs(ask.pub, ticket);
  await mustHaveUsdc();
  const s = await ownSale(ask, sender.publicKey());
  if (s.fund !== FROM_ARC.fund || s.stage !== "open") throw new Refusal("This sale does not wait for USDC.");
  // A sale listed for the visitor's own USDC must not get past the limit on ours.
  if ((await listed(sender.publicKey())) > ARC_RUNS) {
    throw new Refusal("Our test buyer has paid for this wallet often enough. Please use your own USDC.", 403);
  }
  const [best, has] = await Promise.all([readBest(deployment.stub, ask.sale), balance(USDC, address)]);
  if (best || has >= ARC_BID) return ""; // the money is here already
  const going = paidOnArc.get(ask.sale);
  if (going) return going;
  const sent = burn(ARC_AMOUNT, address);
  paidOnArc.set(ask.sale, sent);
  sent.catch(() => paidOnArc.delete(ask.sale));
  return sent;
}

/**
 * Deliver USDC that was sent from Arc. We pay for the delivery, so it must be for this
 * visitor's own wallet, whoever sent it. The network delivers each message once.
 */
export async function deliver(ask: Ask, ticket: unknown): Promise<string> {
  const { sender, address, passkey } = whoIs(ask.pub, ticket);
  if (!HAS_ARC || !/^0x[0-9a-f]{64}$/i.test(ask.call ?? "")) throw new Refusal("That is not a transaction on Arc.");
  await mustHaveRuns(sender, passkey ? PASSKEY_STEPS : MAX_RUNS * 5);
  const m = await attested(ask.call!);
  if (!m) throw new Refusal("Circle has not confirmed it yet. Nothing is lost. Please try again.", 504);
  const d = checked(() => {
    try {
      return readMessage(m.message);
    } catch {
      throw new NotPaidFor("not a transfer to Stellar");
    }
  });
  if (!d.forwarded || d.recipient !== address) {
    throw new Refusal("That USDC is for somebody else's wallet.", 403);
  }
  const bytes = (h: string) => xdr.ScVal.scvBytes(Buffer.from(h.slice(2), "hex"));
  const call = { contract: FORWARDER, fn: "mint_and_forward", args: [bytes(m.message), bytes(m.attestation)] };
  try {
    return (await sendCall(sender, call)).hash;
  } catch (e) {
    if ((await balance(USDC, address)) >= d.amount * 10n) return ""; // delivered before
    throw e;
  }
}
