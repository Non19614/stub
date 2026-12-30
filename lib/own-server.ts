// The server's part when a visitor opens a pool for a fund of their own. It is what an
// issuer's transfer agent and Stub's admin would do: create the shares, approve who may hold
// them, and add the fund to Stub's list. Our test lender puts in the first cash.
//
// The visitor's own wallet does the rest. Our server cannot say what the fund pays.

import "server-only";
import { allowCall, approvalCall, readNextHolder, readSale, transferCall, mayHold } from "./calls";
import deployment from "../deployment.json";
import { MAX_RUNS } from "./demo";
import { issuerKey, lenderKey, sign } from "./keys";
import { NAME, OWN_CHOICES, OWN_START, goodName, nameOf, offerFor, readOwn, type OwnFund } from "./own";
import { BLEND_USDC, ONE_PRESS, depositCall, readUnits } from "./pool";
import type { Ask } from "./request";
import { PERMIT_LEDGERS, Refusal, approve, canHold, freePayer, listed, mustHaveRuns, whoIs, type Who } from "./server";
import { Asset, NETWORK, addr, i128, u32, Operation, TransactionBuilder, balance, callOp, getAccount, permitOnce, send, signNeeded, sleep, view, type Call } from "./stellar";

const STEPS = MAX_RUNS * 5;
/** Pools one place gets first cash for. A failed try uses one up. */
const POOLS = 3;

/** Four characters that belong to this visitor's place, so nobody else can take this code. */
function codeFor(name: string, place: string): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const mark = Buffer.from(sign(`own:${place}`), "base64url");
  return name + Array.from(mark.subarray(0, 4), (b) => letters[b % letters.length]).join("");
}

/** A visitor with a plain test wallet. The passkey wallet signs only what lib/passkey-wallet.ts knows. */
function plain(ask: Ask, ticket: unknown): Who {
  const w = whoIs(ask.pub, ticket);
  if (w.passkey) throw new Refusal("This part needs the instant test wallet.", 403);
  return w;
}

/** A number that the ledger takes once. */
const once = (what: string): bigint => Buffer.from(sign(what), "base64url").readBigInt64BE();

/** Test shares with the visitor's name. Our test issuer issues them, so holding them needs its approval. */
export async function found(ask: Ask, ticket: unknown): Promise<{ hash: string; id: string; code: string }> {
  const { sender, place } = plain(ask, ticket);
  const name = ask.call ?? "";
  if (!goodName(name)) throw new Refusal(`The name needs ${NAME.least} to ${NAME.most} letters, A to Z.`);
  await mustHaveRuns(sender, STEPS);
  const code = codeFor(name, place);
  const asset = new Asset(code, deployment.issuer);
  const id = asset.contractId(NETWORK);
  const there = (): Promise<boolean> => view(id, "symbol").then(() => true, () => false);
  if (await there()) return { hash: "", id, code };
  const { hash } = await orElse(() => send(freePayer(), Operation.createStellarAssetContract({ asset })), there);
  return { hash, id, code };
}

/** If this fails because the same step, sent before a reload, has done it already, that is fine. */
async function orElse(act: () => Promise<{ hash: string }>, done: () => Promise<boolean>): Promise<{ hash: string }> {
  try {
    return await act();
  } catch (e) {
    for (let i = 0; i < 4; i++) {
      if (await done()) return { hash: "" };
      await sleep(1_500);
    }
    throw e;
  }
}

async function mustRead(pool: string): Promise<OwnFund> {
  const o = /^C[A-Z2-7]{55}$/.test(pool) ? await readOwn(pool) : null;
  if (!o) throw new Refusal("There is no such pool here.", 404);
  return o;
}

/** Put the fund on Stub's list, let it hold its shares, and put the first cash into its pool. */
export async function join(ask: Ask, ticket: unknown): Promise<string> {
  const { place } = plain(ask, ticket);
  const o = await mustRead(ask.call ?? "");
  if (o.admin !== ask.pub || o.code !== codeFor(nameOf(o.code), place)) throw new Refusal("That fund is not yours.", 403);
  const issuer = issuerKey();
  const agree = async (call: Call, what: string): Promise<{ hash: string }> =>
    send(freePayer(), callOp(call, [await permitOnce(issuer, call, once(`own:${what}:${place}`), PERMIT_LEDGERS)]));
  const listing = async (): Promise<void> => {
    if (o.approved) return;
    try {
      await orElse(
        () => agree(approvalCall(deployment.stub, "approve", o.fund, o.shares, BLEND_USDC), "list"),
        async () => (await readOwn(o.pool))?.approved === true,
      );
    } catch (e) {
      if (!/exist|nonce/i.test(e instanceof Error ? e.message : "")) throw e;
      throw new Refusal("One test wallet can open one fund. This one has.", 410);
    }
  };
  const held = (): Promise<boolean> => mayHold(o.shares, o.fund);
  const holding = async (): Promise<unknown> => (await held()) || orElse(() => agree(allowCall(o.shares, o.fund, true), `hold:${o.fund}`), held);
  const lender = lenderKey();
  const me = lender.publicKey();
  if (o.approved && (await readUnits(offerFor(o), me)) > 0n) return "";
  // Our lender goes first in a few pools for each place, and no more. An allowance of nothing
  // changes nothing: the ledger only remembers its number, and takes each number once.
  const turn = async (n = 0): Promise<unknown> => {
    const nothing: Call = { contract: BLEND_USDC, fn: "approve", args: [addr(me), addr(deployment.issuer), i128(0n), u32(0)] };
    try {
      return await send(freePayer(), callOp(nothing, [await permitOnce(lender, nothing, once(`own:turn:${place}:${n}`), PERMIT_LEDGERS)]));
    } catch (e) {
      if (!/exist|nonce/i.test(e instanceof Error ? e.message : "")) throw e;
      if (n === POOLS - 1) throw new Refusal("This test wallet has opened its pools. Please start again.", 410);
      return turn(n + 1);
    }
  };
  await Promise.all([listing(), holding(), turn()]);
  // The pool has no admin, and anyone can lend to it. We only go first.
  if ((await balance(BLEND_USDC, me)) < OWN_START) {
    throw new Refusal("Our test lender is out of test USDC. More is on its way: please try again in a minute.", 503);
  }
  const payer = freePayer();
  const put = callOp(depositCall(o.pool, me, OWN_START), undefined, me);
  return (await send(payer, put, { signers: [payer, lender], room: true })).hash;
}

/** Shares of that fund for a visitor who sells. The visitor's wallet has to accept the new asset, so it signs too. */
export async function ownShares(ask: Ask, ticket: unknown): Promise<{ xdr: string; hash: string }> {
  const { sender } = plain(ask, ticket);
  const o = await mustRead(ask.call ?? "");
  if ((await balance(o.shares, ask.pub).catch(() => 0n)) >= ONE_PRESS) return { xdr: "", hash: "" };
  await mustHaveRuns(sender, STEPS);
  const issuer = issuerKey();
  const from = issuer.publicKey();
  const asset = new Asset(o.code, from);
  const known = await canHold(o.shares, ask.pub);
  let b = new TransactionBuilder(await getAccount(sender.publicKey()), { fee: "10000", networkPassphrase: NETWORK });
  if (!known) {
    b = b
      .addOperation(Operation.changeTrust({ asset, source: ask.pub }))
      .addOperation(Operation.setTrustLineFlags({ source: from, trustor: ask.pub, asset, flags: { authorized: true } }));
  }
  b = b.addOperation(Operation.payment({ source: from, destination: ask.pub, asset, amount: (ONE_PRESS / 10_000_000n).toString() }));
  const tx = b.setTimeout(60).build();
  signNeeded(tx, [sender, issuer]);
  return { xdr: tx.toXDR(), hash: "" };
}

/** The issuer approves the contract that will hold the shares of the visitor's next sale. */
export async function approveOwn(ask: Ask, ticket: unknown): Promise<string> {
  const { place } = plain(ask, ticket);
  const o = await mustRead(ask.call ?? "");
  const [holder, n] = await Promise.all([readNextHolder(deployment.stub, ask.pub), listed(ask.pub)]);
  if (n >= MAX_RUNS) throw new Refusal("This test wallet has used its runs. Please start again.", 410);
  // The main button may have asked for this holder already, for our own test shares: wait for neither.
  return (await mayHold(o.shares, holder)) ? "" : approve(holder, place, `own:${n}`, [o.shares]);
}

/** Cash for the fund to pay one sale with. Only the fund's own maker can ask, and once for each sale. */
export async function fundCash(ask: Ask, ticket: unknown): Promise<string> {
  plain(ask, ticket);
  const o = await mustRead(ask.call ?? "");
  if (o.admin !== ask.pub) throw new Refusal("That fund is not yours.", 403);
  if (ask.percent < 1 || ask.percent > OWN_CHOICES.value.to) throw new Refusal("Not a payout this demo has.");
  const s = ask.sale > 0 ? await readSale(deployment.stub, ask.sale) : null;
  if (!s || s.claim !== o.pool || s.fund !== o.fund || s.stage !== "sold") throw new Refusal("That sale is not waiting for this fund.");
  const need = (s.left * BigInt(ask.percent)) / 100n;
  if (s.count > ONE_PRESS) throw new Refusal("That sale is too large for this demo.");
  if ((await balance(BLEND_USDC, o.fund)) >= need) return "";
  const lender = lenderKey();
  const call = transferCall(BLEND_USDC, lender.publicKey(), o.fund, need);
  try {
    return (await send(freePayer(), callOp(call, [await permitOnce(lender, call, once(`own:cash:${ask.sale}`), PERMIT_LEDGERS)]))).hash;
  } catch (e) {
    if ((await balance(BLEND_USDC, o.fund)) >= need) return "";
    throw e;
  }
}
