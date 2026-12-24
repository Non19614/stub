// Live proof on Stellar testnet. Every claim, INCLUDING every refusal, is a
// signed transaction that reached the ledger; a refusal must also carry the
// exact error expected. Prints PASS with links, or "FAILED <id>" and stops.
//
// Run: npm run contracts:build && npm run test:live
// One part only: npm run test:live -- review2   (any name in PARTS, below)
// It takes about eight minutes, because a late bid adds five real minutes.
// The 30-minute limit has its own run: npm run test:live -- latelimit
// So has the seller's day: npm run test:live -- dayfirst   (it prints the second half)

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  approvalCall,
  bidCall,
  listCall,
  offerCall,
  readBest,
  readCredit,
  readOwed,
  readQuote,
  readSale,
  saleCall,
  settleBySellerCall,
  settleCall,
  takeCall,
  withdrawCall,
} from "../../lib/calls";
import { attempt, deployEnv, type Env, type Terms } from "../../lib/env";
import { YEAR, quote as appQuote, splitOver } from "../../lib/quote";
import {
  Keypair,
  addr,
  balance,
  forceTx,
  friendbot,
  i128,
  sendCall,
  simulate,
  sleep,
  txLink,
  u32,
  type RealResult,
} from "../../lib/stellar";

const SELF = fileURLToPath(import.meta.url);
const UNIT = 10_000_000n;
const U = (n: number): bigint => BigInt(n) * UNIT;
const show = (n: bigint): string => (Number(n) / 1e7).toString();
/** SAC error: the account's trustline is frozen. */
const FROZEN = 11;

function fail(id: string, msg: string): never {
  console.error(`\nFAILED ${id}: ${msg}`);
  process.exit(1);
}
function expect(id: string, cond: boolean, msg: string): void {
  if (!cond) fail(id, msg);
}
function pass(id: string, msg: string, links: Record<string, RealResult> = {}): void {
  console.log(`  PASS [${id}] ${msg}`);
  for (const [what, r] of Object.entries(links)) {
    if (!r.hash) fail(id, `"${what}" never reached the ledger: ${r.reason}`);
    console.log(`        ${r.ok ? "done   " : "REFUSED"} ${what}: ${txLink(r.hash)}`);
  }
}
/** On the ledger, refused, for exactly this reason. */
function refused(id: string, what: string, r: RealResult, code: number): void {
  expect(id, !r.ok, `${what}: was allowed`);
  expect(id, r.hash !== "", `${what}: never reached the ledger: ${r.reason}`);
  expect(id, r.codes.includes(code), `${what}: wanted error ${code}, got ${r.reason}`);
}
function done(id: string, what: string, r: RealResult): void {
  expect(id, r.ok, `${what} failed: ${r.reason}`);
}

const soon = (secs: number): number => Math.floor(Date.now() / 1000) + secs;
async function until(time: number, what: string): Promise<void> {
  const wait = time - Math.floor(Date.now() / 1000) + 6;
  if (wait <= 0) return;
  console.log(`  waiting ${wait}s for ${what}…`);
  await sleep(wait * 1000);
}

/** Refused by the ledger because the signature is not one that counts. */
function refusedSigner(id: string, what: string, r: RealResult): RealResult {
  expect(id, !r.ok, `${what}: was allowed`);
  expect(id, r.reason.includes("invalid_action"), `${what}: wrong reason: ${r.reason}`);
  // `sendCall` throws with the hash in its message when the ledger refuses.
  return { ...r, hash: r.hash || (/transaction ([0-9a-f]{64}) failed/.exec(r.reason)?.[1] ?? "") };
}

/** Wait for the close that the contract now holds; late bids move it. */
async function untilClosed(e: Env, id: number): Promise<number> {
  const close = (await readSale(e.stub, id))!.bidsClose;
  await until(close, "bids to close");
  return close;
}

function terms(e: Env, over: Partial<Terms> = {}): Terms {
  const bidsClose = over.bidsClose ?? soon(3600);
  return {
    seller: e.seller.publicKey(),
    fund: e.fund,
    shares: e.shares,
    cash: e.cash,
    count: U(100),
    lowest: U(70),
    rateBps: 1000,
    sellerBps: 5000,
    sellerCutoff: bidsClose + 1,
    ...over,
    bidsClose,
  };
}
async function sold(e: Env, over: Partial<Terms> = {}, buyer = e.buyerB): Promise<number> {
  const id = await e.list(terms(e, over));
  done("setup", "bid", await e.bid(id, buyer, U(80)));
  await e.accept(id);
  return id;
}

/** A real withdraw by someone who is frozen at that moment. */
async function frozenWithdraw(e: Env, who: Keypair): Promise<RealResult> {
  const call = withdrawCall(e.stub, e.cash, who.publicKey());
  await e.setCash(who, true);
  const like = await simulate(who.publicKey(), call);
  await e.setCash(who, false);
  return forceTx(who, call, like);
}

async function gap1(e: Env): Promise<void> {
  console.log("GAP 1: one frozen person never blocks the others");
  for (const [id, role] of [
    ["1a", "outbid bidder"],
    ["1b", "seller"],
    ["1c", "winning buyer"],
  ] as const) {
    const who = { "1a": e.buyerA, "1b": e.seller, "1c": e.buyerB }[id];
    const sale = await e.list(terms(e));
    done(id, "first bid", await e.bid(sale, e.buyerA, U(75)));
    if (id === "1a") await e.setCash(who, false);
    done(id, "higher bid", await e.bid(sale, e.buyerB, U(80)));
    await e.accept(sale);
    if (id !== "1a") await e.setCash(who, false);
    await e.desk(sale, true, 10_000);
    const s = await e.settle(sale, e.buyerB, U(100));
    done(id, "cash-out", s);
    for (const other of [e.seller, e.buyerA, e.buyerB].filter((k) => k !== who)) {
      done(id, "healthy withdraw", await e.withdraw(other));
    }
    const owedBefore = await readCredit(e.stub, e.cash, who.publicKey());
    const w = await frozenWithdraw(e, who);
    refused(id, "frozen withdraw", w, FROZEN);
    const owedAfter = await readCredit(e.stub, e.cash, who.publicKey());
    expect(id, owedAfter === owedBefore && owedAfter > 0n, "the frozen person's money moved");
    await e.setCash(who, true);
    done(id, "withdraw once unfrozen", await e.withdraw(who));
    pass(id, `frozen ${role}: others paid, their own ${show(owedAfter)} TUSD kept for them`, {
      "cash-out": s,
      "frozen withdraw": w,
    });
  }
}

async function gaps2and6(e: Env): Promise<void> {
  console.log("GAP 2: the app's number is the contract's number");
  for (const elapsed of [0, 90 * 86400, YEAR, 3 * YEAR]) {
    const chain = await readQuote(e.stub, U(80), 1000, 5000, elapsed, U(100));
    const app = appQuote(U(80), 1000, 5000, elapsed, U(100));
    const same = chain.buyer === app.buyer && chain.seller === app.seller;
    expect("2", same, `after ${elapsed}s app says ${app.seller}, contract ${chain.seller}`);
  }
  pass("2", "same split at 0 days, 90 days, 1 year and 3 years (read-only check)");

  console.log("\nGAP 6: the winner cannot walk away; for a day only the seller may cancel");
  {
    // The outside review's attack: 300 against an honest 80, then cancel.
    const id = await e.list(terms(e, { bidsClose: soon(40) }));
    done("6", "honest bid", await e.bid(id, e.buyerA, U(80)));
    const big = await e.bid(id, e.buyerB, U(300));
    done("6", "huge bid", big);
    await untilClosed(e, id);
    const winner = refusedSigner("6", "winner cancels", await e.cancel(id, e.buyerB));
    const other = refusedSigner("6", "stranger cancels", await e.cancel(id, e.stranger));
    const before = await balance(e.cash, e.seller.publicKey());
    const held = await e.accept(id);
    const got = (await balance(e.cash, e.seller.publicKey())) - before;
    expect("6", got === U(300), `seller got ${show(got)}`);
    pass("6", "after the close the winner and a stranger are refused; the seller gets the 300", {
      "huge bid": big,
      "winner cancels": winner,
      "stranger cancels": other,
      "seller accepts after the close": held,
    });
  }

  console.log("\nTWO AT ONCE: each sale keeps its own payout");
  {
    const buyers = [await friendbot(), await friendbot()] as const;
    for (const b of buyers) await e.admit(b, { cash: "1000" });
    const ids = [await sold(e, {}, buyers[0]), await sold(e, {}, buyers[1])] as const;
    await e.desk(ids[0], true, 10_000);
    await e.desk(ids[1], true, 7_000);
    const s = await Promise.all([
      e.settle(ids[0], buyers[0], U(100)),
      e.settle(ids[1], buyers[1], U(100)),
    ]);
    done("C", "cash-out at 100%", s[0]);
    done("C", "cash-out at 70%", s[1]);
    const net = [];
    for (const b of buyers) {
      done("C", "withdraw", await e.withdraw(b));
      net.push((await balance(e.cash, b.publicKey())) - U(1000));
    }
    expect("C", net[0]! > U(9) && net[1] === -U(10), `net ${net.join(", ")}`);
    pass("C", `buyer 1 ends ${show(net[0]!)}, buyer 2 ends ${show(net[1]!)} TUSD`, {
      "100% sale": s[0],
      "70% sale": s[1],
    });
  }
}

async function firstReview(e: Env): Promise<void> {
  console.log("\nREVIEW 1.1: only approved funds");
  {
    const spare = await e.deploySpareFund();
    const bad = listCall(e.stub, terms(e, { fund: spare }));
    // Approve it only to learn the call's footprint, then take it away again.
    await e.approve(spare);
    await e.approveNext(e.seller);
    const like = await simulate(e.seller.publicKey(), bad);
    await e.revoke(spare);
    const fake = await forceTx(e.seller, bad, like);
    refused("1.1", "sale on an unapproved fund", fake, 10);

    const id = await e.list(terms(e));
    const again = listCall(e.stub, terms(e));
    await e.approveNext(e.seller);
    const likeAgain = await simulate(e.seller.publicKey(), again);
    await e.revoke(e.fund);
    const afterRevoke = await forceTx(e.seller, again, likeAgain);
    refused("1.1", "new sale after revoke", afterRevoke, 10);
    done("1.1", "bid", await e.bid(id, e.buyerB, U(80)));
    await e.accept(id);
    await e.desk(id, true, 10_000);
    const s = await e.settle(id, e.buyerB, U(100));
    done("1.1", "running sale pays out", s);
    await e.approve(e.fund);
    // Only the admin can approve: a stranger signs for the same call.
    const sneaky = approvalCall(e.stub, "approve", spare, e.shares, e.cash);
    const likeSneaky = await simulate(e.issuer, sneaky);
    const s2 = await forceTx(e.stranger, sneaky, likeSneaky);
    expect("1.1", !s2.ok && s2.hash !== "", "a stranger approved a fund");
    expect("1.1", s2.reason.includes("invalid_action"), `wrong reason: ${s2.reason}`);
    pass("1.1", "unapproved and revoked funds refused; the running sale still paid", {
      "unapproved fund": fake,
      "after revoke": afterRevoke,
      "stranger approving a fund": s2,
      "running sale": s,
    });
  }

  console.log("\nREVIEW 1.2: auctions and cutoffs have limits");
  {
    await e.approveNext(e.seller);
    const like = await simulate(e.seller.publicKey(), listCall(e.stub, terms(e)));
    const tryTerms = (t: Partial<Terms>): Promise<RealResult> =>
      forceTx(e.seller, listCall(e.stub, terms(e, t)), like);
    const past = await tryTerms({ bidsClose: soon(-60) });
    const endless = await tryTerms({ bidsClose: soon(400 * 86400) });
    const never = await tryTerms({ sellerCutoff: soon(5 * YEAR) });
    refused("1.2", "close in the past", past, 11);
    refused("1.2", "400-day auction", endless, 11);
    refused("1.2", "seller cutoff in 5 years", never, 11);
    pass("1.2", "all three refused", {
      "close in the past": past,
      "400-day auction": endless,
      "5-year cutoff": never,
    });
  }

  console.log("\nREVIEW 1.3: money already repaid earns nothing");
  {
    const id = await sold(e);
    await e.desk(id, true, 10_000);
    done("1.3", "mark payable", await e.mark(id, "mark_payable", e.stranger));
    done("1.3", "first payout", await e.settle(id, e.buyerB, U(80)));
    const owed = (await readOwed(e.stub, id)).total;
    const last = await e.settle(id, e.buyerB, U(20));
    done("1.3", "second payout", last);
    const got = BigInt((last.value as [bigint, bigint])[1]);
    const want = splitOver(U(20), owed, 5000).seller;
    expect("1.3", got === want, `seller got ${got}, exact answer is ${want}`);
    pass("1.3", `seller got exactly ${show(got)} of the last 20`, { "second payout": last });
  }

  console.log("\nREVIEW 1.4: the buyer cannot stall; the seller cannot shortchange");
  {
    const bidsClose = soon(45);
    const id = await sold(e, { bidsClose, sellerCutoff: bidsClose + 1 });
    await e.desk(id, true, 10_000);
    const mark = await e.mark(id, "mark_payable", e.stranger);
    done("1.4", "stranger marks payable", mark);
    const bySeller = settleBySellerCall(e.stub, id, U(100), 1n);
    // Same ledger entries as the buyer's own cash-out, which would work now.
    const like = await simulate(e.buyerB.publicKey(), settleCall(e.stub, id, U(100), 1n));
    const early = await forceTx(e.seller, bySeller, like);
    refused("1.4", "seller before the cutoff", early, 7);
    await untilClosed(e, id);
    const likeFull = await simulate(e.seller.publicKey(), bySeller);
    await e.desk(id, true, 5_000);
    const short = await forceTx(e.seller, bySeller, likeFull);
    refused("1.4", "seller leaving the buyer short", short, 13);
    await e.desk(id, true, 10_000);
    const full = await e.settleBySeller(id, U(100));
    done("1.4", "seller cash-out in full", full);
    pass("1.4", "seller refused early and short, allowed when the buyer is paid in full", {
      "stranger marks payable": mark,
      "seller too early": early,
      "buyer left short": short,
      "buyer paid in full": full,
    });
  }
}

async function secondReview(e: Env): Promise<void> {
  console.log("\nREVIEW 2.1: interest stops only while the fund is open");
  {
    const RATE = 10_000n; // 100% a year, so seconds are visible
    const D = 10_000n * BigInt(YEAR);
    const id = await sold(e, { rateBps: Number(RATE) });
    const acceptedAt = (await readSale(e.stub, id))!.acceptedAt;
    await e.desk(id, true, 10_000);
    const mark = await e.mark(id, "mark_payable", e.stranger);
    done("2.1", "mark payable", mark);

    // Still open: nobody can restart the interest.
    const closeCall = saleCall(e.stub, "mark_closed", id);
    await e.desk(id, false, 10_000);
    // `owed` reads all that this call reads when the fund is open; a trial run
    // while it is shut would leave out the check for a freeze.
    const all = { contract: e.stub, fn: "owed", args: [u32(id)] };
    const like = await simulate(e.stranger.publicKey(), all);
    await e.desk(id, true, 10_000);
    const lie = await forceTx(e.stranger, closeCall, like);
    refused("2.1", "mark closed while open", lie, 15);

    const part = await e.settle(id, e.buyerB, U(20)); // a partial payout first
    done("2.1", "partial payout", part);
    const frozen1 = await readOwed(e.stub, id);
    await sleep(12_000);
    const frozen2 = await readOwed(e.stub, id);
    expect("2.1", frozen1.total === frozen2.total, "interest grew while the fund was open");

    await e.desk(id, false, 10_000); // the fund shuts
    const shut = await readOwed(e.stub, id);
    expect("2.1", shut.payable && !shut.fundOpen, "the page would not know to warn the buyer");
    const closed = await e.mark(id, "mark_closed", e.stranger);
    done("2.1", "stranger marks closed", closed);
    await sleep(15_000);
    const growing = await readOwed(e.stub, id);
    expect("2.1", growing.total > frozen2.total, "interest did not resume");

    await e.desk(id, true, 10_000); // and reopens
    const last = await e.settle(id, e.buyerB, U(80));
    done("2.1", "final payout", last);

    // Work the answer out here, apart from the contract, from ledger times.
    let raw = U(80) * RATE * (BigInt(mark.value as bigint) - BigInt(acceptedAt));
    const toInterest = raw / D;
    raw -= toInterest * D;
    const principal = U(80) - (U(20) - toInterest);
    raw += principal * RATE * (BigInt(last.at) - BigInt(closed.value as bigint));
    const want = splitOver(U(80), principal + raw / D, 5000).seller;
    const got = BigInt((last.value as [bigint, bigint])[1]);
    expect("2.1", got === want, `seller got ${got}, exact answer is ${want}`);
    const stuck = splitOver(U(80), frozen2.total, 5000).seller;
    expect("2.1", got < stuck, "same split as if interest had stayed stopped");
    pass("2.1", `owed held at ${show(frozen2.total)}, rose again after the fund shut; split exact`, {
      "mark payable": mark,
      "mark closed while open": lie,
      "partial payout": part,
      "mark closed": closed,
      "final payout": last,
    });
  }

  console.log("\nREVIEW 2.3: no cash-out below the caller's minimum, or for nothing");
  {
    const bidsClose = soon(45);
    const id = await sold(e, { bidsClose, sellerCutoff: bidsClose + 1 });
    await e.desk(id, true, 10_000);
    const buy = (min: bigint, n = U(100)) => settleCall(e.stub, id, n, min);
    let like = await simulate(e.buyerB.publicKey(), buy(1n));
    await e.desk(id, true, 0);
    const zero = await forceTx(e.buyerB, buy(0n), like);
    refused("2.3", "buyer at rate 0", zero, 16);
    await e.desk(id, true, 9_000);
    const low = await forceTx(e.buyerB, buy(U(91)), like);
    refused("2.3", "buyer below own minimum", low, 17);

    await e.desk(id, true, 10_000);
    done("2.3", "mark payable", await e.mark(id, "mark_payable", e.stranger));
    done("2.3", "buyer paid 80", await e.settle(id, e.buyerB, U(80), U(80)));
    // A few seconds of interest may still be owed; clear it so nothing is.
    done("2.3", "buyer paid in full", await e.settle(id, e.buyerB, U(1), U(1)));
    expect("2.3", (await readOwed(e.stub, id)).total === 0n, "buyer is still owed money");
    await untilClosed(e, id);

    const sell = (min: bigint) => settleBySellerCall(e.stub, id, U(19), min);
    like = await simulate(e.seller.publicKey(), sell(1n));
    await e.desk(id, true, 0);
    const zero2 = await forceTx(e.seller, sell(0n), like);
    refused("2.3", "seller at rate 0", zero2, 16);
    await e.desk(id, true, 1); // 0.01%
    const low2 = await forceTx(e.seller, sell(U(19)), like);
    refused("2.3", "seller at 0.01% with a fair minimum", low2, 17);
    expect("2.3", (await readSale(e.stub, id))!.left === U(19), "a refused try lost shares");
    await e.desk(id, true, 10_000);
    const fair = await e.settleBySeller(id, U(19), U(19));
    done("2.3", "seller at a fair price", fair);
    pass("2.3", "four bad prices refused with no shares lost; the fair one went through", {
      "buyer at rate 0": zero,
      "buyer below minimum": low,
      "seller at rate 0": zero2,
      "seller at 0.01%": low2,
      "seller at 100%": fair,
    });
  }
}

/** Accept pays the seller's wallet, or keeps a credit if it cannot receive. */
async function accept(e: Env): Promise<void> {
  console.log("M2.1: accept pays the seller directly");
  const seller = e.seller.publicKey();
  const wallet = (): Promise<bigint> => balance(e.cash, seller);
  const credit = (): Promise<bigint> => readCredit(e.stub, e.cash, seller);
  const ready = async (): Promise<number> => {
    const id = await e.list(terms(e));
    done("M2.1", "bid", await e.bid(id, e.buyerB, U(80)));
    return id;
  };
  {
    const id = await ready();
    const like = await simulate(seller, saleCall(e.stub, "accept", id));
    const before = await wallet();
    const paid = await e.accept(id);
    expect("M2.1a", (await wallet()) - before === U(80), "80 did not reach the wallet");
    expect("M2.1a", (await credit()) === 0n, "a credit was left as well");
    const again = await forceTx(e.seller, saleCall(e.stub, "accept", id), like);
    refused("M2.1a", "accept a second time", again, 4);
    pass("M2.1a", "80 TUSD in the wallet after one transaction; a second accept is refused", {
      accept: paid,
      "accept again": again,
    });
  }
  {
    const id = await ready();
    const like = await simulate(seller, saleCall(e.stub, "accept", id));
    const byStranger = await forceTx(e.stranger, saleCall(e.stub, "accept", id), like);
    expect("M2.1b", !byStranger.ok && byStranger.hash !== "", "a stranger accepted");
    await e.setCash(e.seller, false);
    // The issuer freezes the seller after they signed, before it lands.
    const caught = await forceTx(e.seller, saleCall(e.stub, "accept", id), like);
    expect("M2.1b", caught.ok || (await credit()) === 0n, "a failed accept moved money");
    const kept = caught.ok ? caught : await e.accept(id);
    expect("M2.1b", (await credit()) === U(80), `credit is ${show(await credit())}`);
    await e.setCash(e.seller, true);
    const out = await e.withdraw(e.seller);
    done("M2.1b", "withdraw once unfrozen", out);
    expect("M2.1b", (await credit()) === 0n, "credit not cleared");
    const race = caught.ok ? "accept went through" : `first try refused (${caught.reason.slice(0, 60)})`;
    pass("M2.1b", `frozen seller: 80 kept as a credit, then withdrawn. Frozen mid-way: ${race}`, {
      "accept by a stranger": byStranger,
      "accept signed before the freeze": caught,
      "accept while frozen": kept,
      "withdraw once unfrozen": out,
    });
  }
  {
    const id = await ready();
    await e.dropCash(e.seller); // no trustline at all
    const kept = await e.accept(id);
    expect("M2.1c", (await credit()) === U(80), "no credit for a wallet without the asset");
    await e.desk(id, true, 10_000);
    done("M2.1c", "the buyer is not held up", await e.settle(id, e.buyerB, U(100)));
    await e.admit(e.seller, {});
    const out = await e.withdraw(e.seller);
    done("M2.1c", "withdraw", out);
    pass("M2.1c", `wallet without the asset: sale completes, ${show(await wallet())} paid later`, {
      accept: kept,
      withdraw: out,
    });
  }
  {
    const id = await ready();
    const held = Number((await wallet()) / UNIT);
    await e.limitCash(e.seller, String(held + 10)); // approved, but only 10 more fit
    const kept = await e.accept(id, true);
    expect("M2.1d", (await credit()) === U(80), "no credit for a wallet at its limit");
    await e.limitCash(e.seller, "1000000");
    const out = await e.withdraw(e.seller);
    done("M2.1d", "withdraw", out);
    pass("M2.1d", "wallet at its limit: 80 kept as a credit (needs extra resources, see LIMITS)", {
      accept: kept,
      withdraw: out,
    });
  }
}

/** A late bid adds five minutes, for everyone, and the old times stop working. */
async function late(e: Env): Promise<void> {
  console.log("M2.3: a last-second bid gives others time to answer");
  const first = soon(75);
  const id = await e.list(terms(e, { bidsClose: first, sellerCutoff: first }));
  const read = async () => (await readSale(e.stub, id))!;
  const low = bidCall(e.stub, id, e.buyerA.publicKey(), U(1));
  const like = await simulate(e.buyerA.publicKey(), bidCall(e.stub, id, e.buyerA.publicKey(), U(75)));
  const tooLow = await forceTx(e.buyerA, low, like);
  refused("M2.3", "bid too low", tooLow, 3);
  expect("M2.3", (await read()).bidsClose === first, "a refused bid moved the close");
  const bid = await e.bid(id, e.buyerA, U(75));
  done("M2.3", "late bid", bid);
  const s = await read();
  expect("M2.3", s.bidsClose === first + 300, `close moved by ${s.bidsClose - first}s`);
  expect("M2.3", s.sellerCutoff === first + 300, "the seller's date did not move");
  const raise = (n: bigint) => bidCall(e.stub, id, e.buyerB.publicKey(), n);
  const likeRaise = await simulate(e.buyerB.publicKey(), raise(757_500_000n)); // 1%: allowed
  const small = await forceTx(e.buyerB, raise(757_499_999n), likeRaise);
  refused("M2.3", "a raise one unit under 1%", small, 3);
  await until(first, "the first close to pass");
  const early = refusedSigner("M2.3", "stranger cancels", await e.cancel(id, e.stranger));
  const answer = await e.bid(id, e.buyerB, U(80));
  done("M2.3", "answer after the first close", answer);
  // The same bid would be fine now; it is sent only after the close.
  const next = bidCall(e.stub, id, e.buyerA.publicKey(), U(90));
  const likeNext = await simulate(e.buyerA.publicKey(), next);
  await untilClosed(e, id);
  const tooLate = await forceTx(e.buyerA, next, likeNext);
  refused("M2.3", "bid after the extended close", tooLate, 4);
  pass("M2.3", "a refused bid adds nothing, a raise under 1% is refused, a late bid adds 300 s", {
    "bid too low": tooLow,
    "late bid": bid,
    "0.99% higher": small,
    "stranger cancels in the extra time": early,
    "answer after the first close": answer,
    "bid after the extended close": tooLate,
  });
}

/** Two buyers keep extending until the contract stops them. 32 real minutes. */
async function lateLimit(e: Env): Promise<void> {
  console.log("M2.3: extensions stop 30 minutes after the first close");
  const first = soon(60);
  const id = await e.list(terms(e, { bidsClose: first }));
  const links: Record<string, RealResult> = {};
  let price = U(70);
  let close = first;
  for (let n = 1; n <= 7; n++) {
    await until(close - 45, `the last seconds before close ${n}`);
    const r = await e.bid(id, n % 2 ? e.buyerA : e.buyerB, price);
    price += (price + 99n) / 100n;
    done("M2.3L", `bid ${n}`, r);
    close = (await readSale(e.stub, id))!.bidsClose;
    links[`bid ${n}: close is now +${(close - first) / 60} min`] = r;
    expect("M2.3L", close === first + Math.min(n, 6) * 300, `bid ${n}: +${close - first}s`);
  }
  const next = bidCall(e.stub, id, e.buyerB.publicKey(), U(99));
  const like = await simulate(e.buyerB.publicKey(), next); // fine now, sent too late
  await until(close, "the final close");
  const over = await forceTx(e.buyerB, next, like);
  refused("M2.3L", "bid after the limit", over, 4);
  const stranger = refusedSigner("M2.3L", "stranger cancels", await e.cancel(id, e.stranger));
  const end = await e.cancel(id, e.seller);
  done("M2.3L", "seller cancels", end);
  pass("M2.3L", "six extensions, then none", { ...links, "bid after the limit": over, "stranger cancels": stranger, "seller cancels": end });
}

/** Several sales at once, odd amounts, freezes; the contract ends with nothing. */
async function money(e: Env): Promise<void> {
  const seed = Number(process.env.SEED ?? soon(0));
  console.log(`M2.5: money in equals money out (SEED=${seed})`);
  let x = seed;
  const roll = (n: number): number => (x = (x * 48271) % 2147483647) % n;
  const people = [e.seller, e.buyerA, e.buyerB];
  const all = async (token: string): Promise<bigint> => {
    const each = [...people.map((k) => k.publicKey()), e.stub, e.fund];
    return (await Promise.all(each.map((a) => balance(token, a)))).reduce((a, b) => a + b, 0n);
  };
  const start = [await all(e.cash), await all(e.shares)];
  const links: Record<string, RealResult> = {};
  const ids: number[] = [];
  for (let i = 0; i < 3; i++) {
    const count = U(20 + roll(100)) + BigInt(roll(9_999_999));
    const t = { count, lowest: 1n, rateBps: roll(10_001), sellerBps: roll(10_001) };
    ids.push(await e.list(terms(e, t)));
  }
  const pay = (n: bigint, of: number): bigint => (n * BigInt(of)) / 100n;
  await Promise.all(
    [e.buyerA, e.buyerB].map(async (b, k) => {
      for (const id of ids) {
        const count = (await readSale(e.stub, id))!.count;
        // Both bid on every sale at the same time. The ledger refuses one of them,
        // because it was prepared for a sale without the other's bid. Buyer 2
        // offers more, so trying again must succeed and refund buyer 1.
        const n = pay(count, 50 + 10 * k + roll(10)) + BigInt(roll(1000));
        let r = await e.bid(id, b, n);
        if (!r.ok && k === 1) r = await e.bid(id, b, n);
        if (k === 1) done("M2.5", "the higher bid", r);
        if (r.ok) links[`bid on ${id} by buyer ${k + 1}`] = r;
      }
    }),
  );
  expect("M2.5", (await readCredit(e.stub, e.cash, e.buyerA.publicKey())) > 0n, "nobody was outbid");
  await e.setCash(e.seller, false);
  links["accept, seller frozen"] = await e.accept(ids[0]!);
  await e.setCash(e.seller, true);
  links["accept, paid at once"] = await e.accept(ids[1]!);
  const held = async (): Promise<void> => {
    // What the contract holds is exactly what it owes.
    let owes = 0n;
    for (const p of people) owes += await readCredit(e.stub, e.cash, p.publicKey());
    for (const id of ids) {
      const s = (await readSale(e.stub, id))!;
      if (s.stage === "open") owes += (await readBest(e.stub, id))?.cash ?? 0n;
    }
    const has = await balance(e.cash, e.stub);
    expect("M2.5", has === owes, `holds ${has}, owes ${owes}`);
  };
  await held();
  for (const id of ids.slice(0, 2)) {
    await e.desk(id, true, 1 + roll(12_000));
    const best = (await readBest(e.stub, id))!.buyer;
    const buyer = best === e.buyerA.publicKey() ? e.buyerA : e.buyerB;
    await e.setCash(buyer, false);
    const part = 10_000_000n + BigInt(roll(100_000_000));
    const p1 = await e.settle(id, buyer, part);
    done("M2.5", "partial payout to a frozen buyer", p1);
    await held();
    await e.desk(id, true, 1 + roll(12_000));
    const p2 = await e.settle(id, buyer, (await readSale(e.stub, id))!.left);
    done("M2.5", "final payout", p2);
    await e.setCash(buyer, true);
    links[`partial payout on ${id}`] = p1;
    links[`final payout on ${id}`] = p2;
  }
  const c = await e.cancel(ids[2]!, e.seller);
  done("M2.5", "cancel", c);
  await held();
  for (const p of people) done("M2.5", "withdraw", await e.withdraw(p));
  done("M2.5", "shares back", await e.returnShares(ids[2]!, e.stranger));
  expect("M2.5", (await balance(e.cash, e.stub)) === 0n, "cash was left in the contract");
  for (const id of ids) {
    const at = (await readSale(e.stub, id))!.holder;
    const left = [await balance(e.shares, at), await balance(e.cash, at)];
    expect("M2.5", left[0] === 0n && left[1] === 0n, `holder ${id} still has ${left}`);
  }
  const end = [await all(e.cash), await all(e.shares)];
  expect("M2.5", end[0] === start[0] && end[1] === start[1], `total ${start} became ${end}`);
  pass("M2.5", "three sales, freezes, odd amounts: the contract ends with exactly 0 and 0", {
    ...links,
    cancel: c,
  });
}

/** What one sale holds and records, to show that another sale did not change it. */
async function allOf(e: Env, id: number): Promise<string> {
  const s = (await readSale(e.stub, id))!;
  const held = await Promise.all([balance(e.shares, s.holder), balance(e.cash, s.holder)]);
  return JSON.stringify([held, s.left, s.stage, s.paidIn, s.toSeller, s.claim, s.stub], (_k, v) =>
    typeof v === "bigint" ? v.toString() : (v as unknown),
  );
}
const holderOf = async (e: Env, id: number): Promise<string> =>
  (await readSale(e.stub, id))!.holder;

/** Gap 4: the issuer claws back the shares of one sale. */
async function clawback(e: Env): Promise<void> {
  console.log("M2.2: a clawback hits one sale only");
  const other = await sold(e);
  const before = await allOf(e, other);
  {
    const next = await e.approveNext(e.seller);
    const call = listCall(e.stub, terms(e));
    const like = await simulate(e.seller.publicKey(), call);
    await e.allow(e.shares, next, false);
    const no = await forceTx(e.seller, call, like);
    refused("M2.2a", "list without the issuer's approval", no, FROZEN);
    pass("M2.2a", "no approval, no sale", { "list without approval": no });
  }
  {
    const id = await e.list(terms(e));
    done("M2.2b", "bid", await e.bid(id, e.buyerA, U(75)));
    const call = saleCall(e.stub, "accept", id);
    const like = await simulate(e.seller.publicKey(), call);
    const early = refusedSigner("M2.2b", "stranger cancels", await e.cancel(id, e.stranger));
    const at = await holderOf(e, id);
    const claw = await e.clawback(at, U(1));
    const no = await forceTx(e.seller, call, like);
    refused("M2.2b", "accept with a share missing", no, 19);
    const out = await e.cancel(id, e.stranger); // long before the close
    done("M2.2b", "cancel at once", out);
    const had = await balance(e.cash, e.buyerA.publicKey());
    const paid = await e.withdraw(e.buyerA);
    done("M2.2b", "withdraw", paid);
    const back = (await balance(e.cash, e.buyerA.publicKey())) - had;
    expect("M2.2b", back === U(75), `bidder got ${show(back)}`);
    const home = await e.returnShares(id, e.stranger);
    done("M2.2b", "shares home", home);
    expect("M2.2b", BigInt(home.value as bigint) === U(99), "the 99 left did not go home");
    pass("M2.2b", "one share taken before the sale: no accept, and the bidder is out at once", {
      "stranger cancels before the clawback": early,
      clawback: claw,
      accept: no,
      "cancel at once": out,
      "bid returned": paid,
      "99 shares returned": home,
    });
  }
  {
    const id = await sold(e, { rateBps: 0 });
    await e.desk(id, true, 10_000);
    const p1 = await e.settle(id, e.buyerB, U(50));
    done("M2.2c", "first payout", p1);
    const like = await simulate(e.buyerB.publicKey(), settleCall(e.stub, id, U(50), 1n));
    const claw = await e.clawback(await holderOf(e, id), U(10));
    const no = await forceTx(e.buyerB, settleCall(e.stub, id, U(50), 1n), like);
    refused("M2.2c", "cash out 50 when 40 are left", no, 8);
    const p2 = await e.settle(id, e.buyerB, U(40));
    done("M2.2c", "second payout", p2);
    const [buyer, seller] = (p2.value as [bigint, bigint]).map(BigInt);
    expect("M2.2c", buyer === U(35) && seller === U(5), `split was ${buyer}, ${seller}`);
    pass("M2.2c", "10 taken between two payouts: the buyer's last 30 first, then 5 and 5", {
      "first payout": p1,
      clawback: claw,
      "cash out more than is left": no,
      "second payout": p2,
    });
  }
  {
    const id = await sold(e, { rateBps: 0 });
    await e.desk(id, true, 10_000);
    const like = await simulate(e.buyerB.publicKey(), settleCall(e.stub, id, U(100), 1n));
    const claw = await e.clawback(await holderOf(e, id), U(100));
    const no = await forceTx(e.buyerB, settleCall(e.stub, id, U(100), 1n), like);
    refused("M2.2d", "cash out shares that are gone", no, 8);
    expect("M2.2d", (await allOf(e, other)) === before, "the other sale changed");
    await e.desk(other, true, 10_000);
    const paid = await e.settle(other, e.buyerB, U(100));
    done("M2.2d", "the other sale", paid);
    pass("M2.2d", "all taken: the buyer gets nothing; the other sale never changed and paid", {
      clawback: claw,
      "cash out": no,
      "the other sale pays": paid,
    });
  }
}

/** Gap 4: the issuer freezes the shares of one sale. */
async function freeze(e: Env): Promise<void> {
  console.log("M2.2: a freeze stops one sale only");
  const other = await sold(e);
  const before = await allOf(e, other);
  {
    const id = await e.list(terms(e));
    done("M2.2e", "bid", await e.bid(id, e.buyerB, U(80)));
    const at = await holderOf(e, id);
    const [accept, bid] = [
      saleCall(e.stub, "accept", id),
      bidCall(e.stub, id, e.buyerA.publicKey(), U(90)),
    ];
    const like = await simulate(e.seller.publicKey(), accept);
    const likeBid = await simulate(e.buyerA.publicKey(), bid);
    const ice = await e.allow(e.shares, at, false);
    const no = await forceTx(e.seller, accept, like);
    refused("M2.2e", "accept while frozen", no, 18);
    const noBid = await forceTx(e.buyerA, bid, likeBid);
    refused("M2.2e", "bid while frozen", noBid, 18);
    await e.allow(e.shares, at, true);
    const yes = await e.accept(id);
    pass("M2.2e", "frozen before the sale: no bids, no accept; both work again after", {
      freeze: ice,
      accept: no,
      bid: noBid,
      "accept after": yes,
    });
  }
  {
    const id = await sold(e, { rateBps: 10_000 }); // 100% a year, so seconds show
    await e.desk(id, true, 10_000);
    const p1 = await e.settle(id, e.buyerB, U(40));
    done("M2.2f", "first payout", p1);
    const at = await holderOf(e, id);
    const mark = saleCall(e.stub, "mark_payable", id);
    const like = await simulate(e.stranger.publicKey(), mark);
    const cash = settleCall(e.stub, id, U(60), 1n);
    const likeCash = await simulate(e.buyerB.publicKey(), cash);
    const ice = await e.allow(e.shares, at, false);
    const first = await readOwed(e.stub, id);
    expect("M2.2f", first.frozen && first.fundOpen, "the page would not see the freeze");
    const noMark = await forceTx(e.stranger, mark, like);
    refused("M2.2f", "stop the interest while frozen", noMark, 18);
    const noCash = await forceTx(e.buyerB, cash, likeCash);
    refused("M2.2f", "cash out while frozen", noCash, 18);
    const later = await readOwed(e.stub, id);
    expect("M2.2f", later.interest > first.interest, "interest stood still");
    // Interest that was stopped before the freeze can be started again.
    await e.allow(e.shares, at, true);
    done("M2.2f", "stop interest", await e.mark(id, "mark_payable", e.stranger));
    await e.allow(e.shares, at, false);
    const restart = await e.mark(id, "mark_closed", e.stranger);
    done("M2.2f", "restart interest while the fund is open", restart);
    await e.allow(e.shares, at, true);
    const p2 = await e.settle(id, e.buyerB, U(60));
    done("M2.2f", "second payout", p2);
    expect("M2.2f", (await allOf(e, other)) === before, "the other sale changed");
    pass("M2.2f", "frozen between two payouts: interest runs, nothing is lost, others unchanged", {
      "first payout": p1,
      freeze: ice,
      "stop interest": noMark,
      "cash out": noCash,
      "restart interest": restart,
      "second payout": p2,
    });
  }
  {
    const at = await holderOf(e, other);
    const steal = { contract: at, fn: "send", args: [addr(e.shares), addr(e.stranger.publicKey()), i128(1n)] };
    const plain = { contract: e.shares, fn: "transfer", args: [addr(at), addr(e.stranger.publicKey()), i128(1n)] };
    const byStranger = refusedSigner("M2.2g", "stranger", await attempt(e.stranger, steal));
    const byIssuer = refusedSigner("M2.2g", "issuer", await attempt(e.issuerKey, steal));
    const direct = refusedSigner("M2.2g", "token", await attempt(e.stranger, plain));
    await e.allow(e.shares, e.stub, false); // Stub's own address: it holds no shares
    await e.desk(other, true, 10_000);
    const paid = await e.settle(other, e.buyerB, U(100));
    done("M2.2g", "the other sale", paid);
    pass("M2.2g", "nobody can move held shares; freezing Stub's own address stops nothing", {
      "stranger asks the holder": byStranger,
      "issuer asks the holder": byIssuer,
      "stranger moves the token": direct,
      "sale pays all the same": paid,
    });
  }
}

/** Gap 7: the claim and the stub change hands. */
async function passOn(e: Env): Promise<void> {
  console.log("M2.4: passing on the claim and the stub");
  const [A, S] = [e.buyerA.publicKey(), e.stranger.publicKey()];
  const credit = (who: string): Promise<bigint> => readCredit(e.stub, e.cash, who);
  const id = await sold(e, { rateBps: 0 });
  await e.desk(id, true, 10_000);
  const p1 = await e.settle(id, e.buyerB, U(90)); // 85 and 5, credited to the old owners
  done("M2.4a", "first payout", p1);
  {
    const self = offerCall(e.stub, id, "claim", e.buyerB.publicKey());
    const good = offerCall(e.stub, id, "claim", A);
    const sim = (): ReturnType<typeof simulate> => simulate(e.buyerB.publicKey(), good);
    const toSelf = await forceTx(e.buyerB, self, await sim());
    refused("M2.4a", "offer to yourself", toSelf, 22);
    const toStub = await forceTx(e.buyerB, offerCall(e.stub, id, "claim", e.stub), await sim());
    refused("M2.4a", "offer to Stub", toStub, 22);
    const notMine = refusedSigner("M2.4a", "not the owner", await e.offer(id, "claim", e.seller, A));
    const offer = await e.offer(id, "claim", e.buyerB, A);
    done("M2.4a", "offer", offer);
    pass("M2.4a", "only the owner can offer, and not to themselves or to Stub", {
      "to yourself": toSelf,
      "to Stub": toStub,
      "by someone else": notMine,
      offer,
    });
  }
  const take = takeCall(e.stub, id, "claim", U(10), 0n);
  {
    const like = async (): ReturnType<typeof simulate> => simulate(A, take);
    const l1 = await like();
    await e.setShares(e.buyerA, false);
    const frozenTo = await forceTx(e.buyerA, take, l1);
    refused("M2.4b", "a frozen wallet takes it", frozenTo, 23);
    await e.setShares(e.buyerA, true);
    const l2 = await like();
    await e.setShares(e.buyerB, false);
    const frozenFrom = await forceTx(e.buyerA, take, l2);
    refused("M2.4b", "taking it from a frozen owner", frozenFrom, 23);
    await e.setShares(e.buyerB, true);
    const l3 = await like();
    await e.allow(e.shares, await holderOf(e, id), false);
    const during = await forceTx(e.buyerA, take, l3);
    refused("M2.4b", "taking it while the shares are frozen", during, 18);
    await e.allow(e.shares, await holderOf(e, id), true);
    const nobody = await friendbot(); // no trustlines at all
    done("M2.4b", "offer", await e.offer(id, "stub", e.seller, nobody.publicKey()));
    const raw = takeCall(e.stub, id, "stub", 0n, U(1000));
    const unapproved = await forceTx(nobody, raw, await like());
    expect("M2.4b", !unapproved.ok && unapproved.hash !== "", "an unapproved wallet took it");
    expect("M2.4b", (await readSale(e.stub, id))!.stub === e.seller.publicKey(), "the stub moved");
    pass("M2.4b", "refused: frozen receiver, frozen owner, frozen shares, unapproved wallet", {
      "frozen receiver": frozenTo,
      "frozen owner": frozenFrom,
      "frozen shares": during,
      "unapproved wallet": unapproved,
    });
  }
  {
    const l = await simulate(A, take);
    done("M2.4c", "owner cashes out first", await e.settle(id, e.buyerB, U(4)));
    const empty = await forceTx(e.buyerA, take, l); // was shown 10 shares; 6 are left
    refused("M2.4c", "fewer shares than shown", empty, 24);
    const taken = await e.take(id, "claim", e.buyerA, U(6), 0n);
    done("M2.4c", "take with the true numbers", taken);
    done("M2.4c", "offer the stub", await e.offer(id, "stub", e.seller, S));
    const stub = await e.take(id, "stub", e.stranger, U(6), 0n);
    done("M2.4c", "take the stub", stub);
    pass("M2.4c", "an emptied claim is refused; the true one goes through", {
      "fewer shares than shown": empty,
      "claim taken": taken,
      "stub taken": stub,
    });
  }
  {
    const old = [await credit(e.buyerB.publicKey()), await credit(e.seller.publicKey())];
    const oldBuyer = refusedSigner("M2.4d", "old buyer", await e.settle(id, e.buyerB, U(6)));
    const call = settleCall(e.stub, id, U(6), 1n);
    const early = settleBySellerCall(e.stub, id, U(6), 1n);
    const bySeller = await forceTx(e.seller, early, await simulate(A, call));
    const oldSeller = refusedSigner("M2.4d", "old seller", bySeller);
    const newStub = await forceTx(e.stranger, early, await simulate(A, call));
    refused("M2.4d", "new stub owner before the date", newStub, 7); // known, only too early
    const paid = await e.settle(id, e.buyerA, U(6));
    done("M2.4d", "new owner cashes out", paid);
    const now = [await credit(e.buyerB.publicKey()), await credit(e.seller.publicKey())];
    expect("M2.4d", now[0] === old[0] && now[1] === old[1], "old credits changed");
    const [a, s] = [await credit(A), await credit(S)];
    expect("M2.4d", a === U(3) && s === U(3), `new owners got ${a} and ${s}`);
    pass("M2.4d", "only the new owners are paid; what was credited before stays put", {
      "old buyer cashes out": oldBuyer,
      "old seller cashes out": oldSeller,
      "new stub owner, too early": newStub,
      "new claim owner cashes out": paid,
    });
  }
}

/** First half of a proof that takes a day: a sale with a bid, left alone. */
async function dayFirst(e: Env): Promise<void> {
  const id = await e.list(terms(e, { bidsClose: soon(40) }));
  done("DAY", "bid", await e.bid(id, e.buyerB, U(80)));
  const close = await untilClosed(e, id);
  const no = refusedSigner("DAY", "stranger cancels", await e.cancel(id, e.stranger));
  pass("DAY", "refused while the seller's day runs", { "stranger cancels": no });
  console.log(`After ${new Date((close + 86_400) * 1000).toISOString()} run:`);
  console.log(`  npm run test:live -- daysecond ${e.stub} ${id}`);
}

/** Second half: somebody new cancels, and the bidder's money goes back. */
async function daySecond(stub: string, id: number): Promise<void> {
  const [sale, best] = [await readSale(stub, id), await readBest(stub, id)];
  if (!sale || !best) throw new Error("no such sale, or no bid on it");
  const anyone = await friendbot();
  const before = await balance(sale.cash, best.buyer);
  const end = await sendCall(anyone, saleCall(stub, "cancel", id), true);
  const paid = await sendCall(anyone, withdrawCall(stub, sale.cash, best.buyer), true);
  const back = (await balance(sale.cash, best.buyer)) - before;
  expect("DAY", back === best.cash, `bidder got ${show(back)} of ${show(best.cash)}`);
  pass("DAY", `after a day a stranger could cancel; ${show(back)} went back to the bidder`, {
    "stranger cancels": end,
    "bid returned": paid,
  });
}

/** Independent parts. Each deploys its own contracts, issuer and accounts. */
const PARTS: Record<string, (e: Env) => Promise<void>> = {
  gap1,
  gaps2and6,
  review1: firstReview,
  review2: secondReview,
  accept,
  late,
  money,
  clawback,
  freeze,
  pass: passOn,
};

async function runPart(name: string): Promise<void> {
  const part = { ...PARTS, latelimit: lateLimit, dayfirst: dayFirst }[name];
  if (!part) throw new Error(`no part "${name}"; choose ${Object.keys(PARTS).join(", ")}`);
  const e = await deployEnv();
  console.log(`[${name}] Stub contract ${e.stub}, test fund desk ${e.fund}\n`);
  await part(e);
}

/** All parts at once, each in its own process; output is printed per part. */
async function runAll(): Promise<void> {
  console.log("Running all parts at once on testnet, each on fresh contracts…");
  const codes = await Promise.all(
    Object.keys(PARTS).map(
      (name) =>
        new Promise<number>((resolve) => {
          const child = spawn(process.execPath, [...process.execArgv, SELF, name]);
          let out = "";
          child.stdout.on("data", (d: Buffer) => (out += d.toString()));
          child.stderr.on("data", (d: Buffer) => (out += d.toString()));
          child.on("error", (err) => (out += err.message));
          child.on("close", (code) => {
            console.log(`\n${out}`);
            resolve(code ?? 1);
          });
        }),
    ),
  );
  const bad = Object.keys(PARTS).filter((_, i) => codes[i] !== 0);
  if (bad.length) fail("live proof", `parts that failed: ${bad.join(", ")}`);
  console.log("LIVE PROOF: all claims passed");
}

const only = process.argv[2];
const start = (): Promise<void> => {
  if (only === "daysecond") return daySecond(process.argv[3] ?? "", Number(process.argv[4]));
  return only ? runPart(only) : runAll();
};
start().catch((err: unknown) => {
  console.error("\nFAILED, the live proof crashed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
