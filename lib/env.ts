// A throwaway environment for the live tests: fresh issuer, contracts, seller,
// two test buyers and a stranger, with the actions the tests need.

import {
  allowCall,
  approvalCall,
  bidCall,
  listCall,
  offerCall,
  readNextHolder,
  returnSharesCall,
  saleCall,
  setDeskCall,
  settleBySellerCall,
  settleCall,
  takeCall,
  withdrawCall,
  type Part,
  type Terms,
} from "./calls";
import { CASH_CODE, SHARE_CODE } from "./demo";
import { deployContracts, deployWasm, type Deployment } from "./deploy";
import {
  Asset,
  Keypair,
  Operation,
  addr,
  balance,
  callOp,
  i128,
  friendbot,
  send,
  sendCall,
  type Call,
  type RealResult,
} from "./stellar";

export type { Terms };

/** Send a call that may fail, without throwing. An unsent call has no hash. */
export async function attempt(source: Keypair, c: Call, room = true): Promise<RealResult> {
  try {
    return await sendCall(source, c, room);
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    return { ok: false, hash: "", reason, codes: [], value: undefined, at: 0 };
  }
}

export async function deployEnv() {
  const [issuer, seller, buyerA, buyerB, stranger, second] = await Promise.all([
    friendbot(),
    friendbot(),
    friendbot(),
    friendbot(),
    friendbot(),
    friendbot(),
  ]);
  const d: Deployment = await deployContracts(issuer);
  const SH = new Asset(SHARE_CODE, issuer.publicKey());
  const CA = new Asset(CASH_CODE, issuer.publicKey());
  const { stub, fund, shares, cash } = d;

  /** Trustlines, approval and starting money, in one transaction. */
  const admit = (who: Keypair, opts: { shares?: string; cash?: string }): Promise<RealResult> => {
    const source = who.publicKey();
    const ops = [SH, CA].flatMap((asset) => [
      Operation.changeTrust({ asset, source }),
      Operation.setTrustLineFlags({ trustor: source, asset, flags: { authorized: true } }),
    ]);
    if (opts.shares) {
      ops.push(Operation.payment({ destination: source, asset: SH, amount: opts.shares }));
    }
    if (opts.cash) {
      ops.push(Operation.payment({ destination: source, asset: CA, amount: opts.cash }));
    }
    return send(issuer, ops, { soroban: false, signers: [issuer, who] });
  };
  await admit(seller, { shares: "10000" });
  await admit(buyerA, { cash: "100000" });
  await admit(buyerB, { cash: "100000" });
  await admit(stranger, {});

  const setCash = async (who: Keypair, authorized: boolean): Promise<void> => {
    const trustor = who.publicKey();
    await send(issuer, Operation.setTrustLineFlags({ trustor, asset: CA, flags: { authorized } }), {
      soroban: false,
    });
  };

  /** Freeze or free a wallet's test shares. */
  const setShares = async (who: Keypair, authorized: boolean): Promise<void> => {
    const trustor = who.publicKey();
    await send(issuer, Operation.setTrustLineFlags({ trustor, asset: SH, flags: { authorized } }), {
      soroban: false,
    });
  };

  /** Give all test cash back and remove the trustline. */
  const dropCash = async (who: Keypair): Promise<void> => {
    const source = who.publicKey();
    const held = await balance(cash, source);
    const amount = `${held / 10_000_000n}.${String(held % 10_000_000n).padStart(7, "0")}`;
    const ops = [Operation.changeTrust({ asset: CA, source, limit: "0" })];
    if (held > 0n) {
      ops.unshift(Operation.payment({ source, destination: issuer.publicKey(), asset: CA, amount }));
    }
    await send(who, ops, { soroban: false });
  };

  /** The most test cash a wallet will hold. */
  const limitCash = (who: Keypair, limit: string): Promise<RealResult> =>
    send(who, Operation.changeTrust({ asset: CA, limit }), { soroban: false });

  /**
   * The issuer lets an address hold an asset, or freezes it. `payer` sends it,
   * so that two can go at the same time.
   */
  const allow = (token: string, who: string, yes = true, payer = issuer): Promise<RealResult> =>
    send(payer, callOp(allowCall(token, who, yes), undefined, issuer.publicKey()), {
      signers: payer === issuer ? [issuer] : [payer, issuer],
    });
  /** Approve the holding contract of `who`'s next sale, before it exists. */
  const approveNext = async (who: Keypair): Promise<string> => {
    const next = await readNextHolder(stub, who.publicKey());
    await Promise.all([allow(shares, next), allow(cash, next, true, second)]);
    return next;
  };

  return {
    ...d,
    allow,
    approveNext,
    dropCash,
    limitCash,
    issuerKey: issuer,
    seller,
    buyerA,
    buyerB,
    stranger,
    admit,
    list: async (t: Terms): Promise<number> => {
      await approveNext(seller);
      return Number((await sendCall(seller, listCall(stub, t))).value);
    },
    offer: (id: number, part: Part, from: Keypair, to: string) =>
      attempt(from, offerCall(stub, id, part, to)),
    take: (id: number, part: Part, who: Keypair, minShares: bigint, limit: bigint) =>
      attempt(who, takeCall(stub, id, part, minShares, limit)),
    returnShares: (id: number, who: Keypair) => attempt(who, returnSharesCall(stub, id)),
    /** The issuer takes back some of the shares held at `from`. */
    clawback: (from: string, n: bigint) =>
      sendCall(issuer, { contract: shares, fn: "clawback", args: [addr(from), i128(n)] }),
    bid: (id: number, b: Keypair, n: bigint) =>
      attempt(b, bidCall(stub, id, b.publicKey(), n)),
    /** With no extra room, as an ordinary wallet sends it, unless asked. */
    accept: (id: number, room = false) => sendCall(seller, saleCall(stub, "accept", id), room),
    settle: (id: number, b: Keypair, n: bigint, min = 1n) =>
      attempt(b, settleCall(stub, id, n, min)),
    settleBySeller: (id: number, n: bigint, min = 1n) =>
      attempt(seller, settleBySellerCall(stub, id, n, min)),
    mark: (id: number, fn: "mark_payable" | "mark_closed", who: Keypair) =>
      attempt(who, saleCall(stub, fn, id)),
    cancel: (id: number, who: Keypair) => attempt(who, saleCall(stub, "cancel", id)),
    withdraw: (who: Keypair) => attempt(who, withdrawCall(stub, cash, who.publicKey())),
    approve: (f: string) => sendCall(issuer, approvalCall(stub, "approve", f, shares, cash)),
    revoke: (f: string) => sendCall(issuer, approvalCall(stub, "revoke", f, shares, cash)),
    /** A second desk, never approved. */
    deploySpareFund: () =>
      deployWasm(issuer, "fund", [addr(issuer.publicKey()), addr(shares), addr(cash)]),
    desk: (id: number, open: boolean, rateBps: number) =>
      sendCall(issuer, setDeskCall(fund, id, open, rateBps)),
    setCash,
    setShares,
  };
}

export type Env = Awaited<ReturnType<typeof deployEnv>>;

