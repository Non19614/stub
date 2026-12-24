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
  mayHold,
  readBest,
  readNextHolder,
  readOwed,
  readSale,
  setDeskCall,
  settleCall,
  type SaleView,
} from "./calls";
import { M2 } from "./m2";
import { BIDS, CASH_CODE, MAX_RUNS, PAYOUTS, SHARES, SHARE_CODE } from "./demo";
import { POOL_SIZE, buyerKey, issuerKey, poolKey, senderFor, sign } from "./keys";
import { EXPIRES_SECS, STEPS, askText, type Ask } from "./request";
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
  callOp,
  getAccount,
  patient,
  permitOnce,
  scValToNative,
  send,
  server,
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
  const { step, pub, sale, percent, expires, sig } = body;
  const known = (STEPS as readonly unknown[]).includes(step);
  const whole = [sale, percent, expires].every((n) => Number.isSafeInteger(n) && Number(n) >= 0);
  if (!known || !whole || typeof pub !== "string" || typeof sig !== "string") {
    throw new Refusal("This request is not signed by your wallet.", 401);
  }
  const ask = { step, pub, sale, percent, expires } as Ask;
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

const PER_ADDRESS = Math.min(200, Number(process.env.NEW_VISITORS_PER_ADDRESS ?? 20));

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

/** Ties a place to one wallet, so the server needs no memory of its own. */
const ticketFor = (pub: string, place: string): string =>
  `${place}.${sign(`ticket:${pub}:${place}`)}`;
function senderOf(pub: string, ticket: unknown): Keypair {
  const [place = "", tag = ""] = String(ticket ?? "").split(".");
  if (!same(tag, sign(`ticket:${pub}:${place}`))) {
    throw new Refusal("Your test session has ended. Please start again.", 410);
  }
  return senderFor(place);
}

/** An account of ours to pay with, not used in the last 20 seconds if possible. */
function freePayer(): Keypair {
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
 * Give the visitor 100 test shares. For a new visitor this also creates their
 * account, which needs their signature: the transaction is returned half-signed
 * and the browser signs and sends it.
 */
export async function prepare(
  pub: string,
  ip: string,
  ticket: unknown,
): Promise<{ xdr: string; ticket: string }> {
  const issuer = issuerKey();
  const from = issuer.publicKey();
  const shares = new Asset(SHARE_CODE, from);
  const cash = new Asset(CASH_CODE, from);
  const amount = (SHARES / 10_000_000n).toString();
  const give = Operation.payment({ source: from, destination: pub, asset: shares, amount });

  const known = await accountExists(pub);
  let place = "";
  let payer: Keypair;
  let ops: Op[];
  if (known) {
    payer = senderOf(pub, ticket);
    // The sender's number goes up by one for each step, five steps to a run.
    const used = BigInt((await getAccount(payer.publicKey())).sequenceNumber()) & 0xffffffffn;
    if (used >= BigInt(MAX_RUNS * 5)) {
      throw new Refusal("This test wallet has used its runs. Please start again.", 410);
    }
    ops = [give];
  } else {
    const holder = M2 ? readNextHolder(deployment.stub, pub) : null;
    holder?.catch(() => {}); // if no place is found, nobody waits for this
    place = await newPlace(ip);
    // Start the first sale's approval now, so that nobody has to wait for it.
    if (holder) {
      const first = holder.then((h) => approve(h, place, 0));
      after(() => first.catch(() => {})); // the page asks again if this fails
    }
    payer = freePayer();
    const sender = senderFor(place).publicKey();
    ops = [
      Operation.createAccount({ destination: pub, startingBalance: "20" }),
      Operation.createAccount({ destination: sender, startingBalance: "20" }),
      ...[shares, cash].flatMap((asset) => [
        Operation.changeTrust({ asset, source: pub }),
        Operation.setTrustLineFlags({
          source: from,
          trustor: pub,
          asset,
          flags: { authorized: true },
        }),
      ]),
      give,
    ];
  }
  let b = new TransactionBuilder(await getAccount(payer.publicKey()), {
    fee: "10000",
    networkPassphrase: NETWORK,
  });
  for (const op of ops) b = b.addOperation(op);
  const tx = b.setTimeout(60).build();
  tx.sign(payer, issuer);
  return { xdr: tx.toXDR(), ticket: known ? String(ticket) : ticketFor(pub, place) };
}

/** How many sales a wallet has listed, from the contract's own storage. */
async function listed(pub: string): Promise<number> {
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
const PERMIT_LEDGERS = 500_000;

/** Approvals on their way, by holding contract, as far as this server knows. */
const onTheWay = new Map<string, Promise<string>>();

/**
 * The issuer approves the holding contract of the visitor's next sale, before it
 * exists: once for the test shares and once for the test cash.
 *
 * The issuer's permission carries a number made from the visitor's place, the
 * number of their sale and the try, and the ledger takes each number once. So a
 * place is good for a fixed number of approvals, whichever wallet or server is used.
 */
function approve(holder: string, place: string, n: number): Promise<string> {
  const going = onTheWay.get(holder);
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
  const all = Promise.all([one(deployment.shares), one(deployment.cash)]).then(([hash]) => hash);
  onTheWay.set(holder, all);
  all.catch(() => {}).finally(() => onTheWay.delete(holder));
  return all;
}

/** The visitor asks for the approval, which is usually on its way already. */
export async function approveHolder(ask: Ask, ticket: unknown): Promise<string> {
  if (!M2) return "";
  senderOf(ask.pub, ticket); // throws unless this ticket is this wallet's
  const { stub, shares, cash } = deployment;
  const [holder, n] = await Promise.all([readNextHolder(stub, ask.pub), listed(ask.pub)]);
  const going = onTheWay.get(holder);
  if (going) return going;
  if (n >= MAX_RUNS) {
    throw new Refusal("This test wallet has used its runs. Please start again.", 410);
  }
  const have = await Promise.all([mayHold(shares, holder), mayHold(cash, holder)]);
  return have.every(Boolean) ? "" : approve(holder, String(ticket).split(".")[0]!, n);
}

async function ownSale(ask: Ask): Promise<SaleView> {
  const s = ask.sale > 0 ? await readSale(deployment.stub, ask.sale) : null;
  if (!s) throw new Refusal("There is no such sale.", 404);
  if (s.seller !== ask.pub) throw new Refusal("That sale is not yours.", 403);
  if (s.count !== SHARES || s.fund !== deployment.fund) throw new Refusal("Not a demo sale.");
  return s;
}

/** Test buyer 1 or 2 bids. Asking twice does nothing the second time. */
export async function bid(ask: Ask, ticket: unknown, n: 1 | 2): Promise<string> {
  const sender = senderOf(ask.pub, ticket);
  const amount = BIDS[n - 1]!;
  const [s, best] = await Promise.all([ownSale(ask), readBest(deployment.stub, ask.sale)]);
  if (best && best.cash >= amount) return "";
  if (s.stage !== "open") throw new Refusal("This sale is no longer open.");
  const buyer = buyerKey(n);
  const call = bidCall(deployment.stub, ask.sale, buyer.publicKey(), amount);
  return (await sendFor(sender, buyer, call)).hash;
}

/** The visitor opens or shuts the test fund, for their own sale only. */
export async function setFund(ask: Ask, ticket: unknown, open: boolean): Promise<string> {
  const sender = senderOf(ask.pub, ticket);
  if (!(PAYOUTS as readonly number[]).includes(ask.percent)) throw new Refusal("Not a demo payout.");
  const s = await ownSale(ask);
  if (s.stage !== "sold") throw new Refusal("This sale is not waiting for the fund.");
  const desk = setDeskCall(deployment.fund, ask.sale, open, ask.percent * 100);
  return (await sendFor(sender, issuerKey(), desk)).hash;
}

/** Only the buyer can cash out at this point, so our test buyer does. */
export async function cashOut(ask: Ask, ticket: unknown): Promise<string> {
  const sender = senderOf(ask.pub, ticket);
  const [s, owed] = await Promise.all([
    ownSale(ask),
    readOwed(deployment.stub, ask.sale).catch(() => null), // only a sold sale has this
  ]);
  if (s.stage === "done") return "";
  if (s.stage !== "sold") throw new Refusal("This sale has not been sold.");
  const n = owed?.shares ?? s.left; // the issuer may have taken some
  const min = (n * BigInt(ask.percent)) / 100n;
  const call = settleCall(deployment.stub, ask.sale, n, min > 0n ? min : 1n);
  return (await sendFor(sender, buyerKey(2), call)).hash;
}
