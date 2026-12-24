// A throwaway environment for the live tests: fresh issuer, contracts, seller,
// two test buyers and a stranger, with the actions the tests need.

import {
  approvalCall,
  bidCall,
  listCall,
  saleCall,
  setDeskCall,
  settleBySellerCall,
  settleCall,
  withdrawCall,
  type Terms,
} from "./calls";
import { CASH_CODE, SHARE_CODE } from "./demo";
import { deployContracts, deployWasm, type Deployment } from "./deploy";
import {
  Asset,
  Keypair,
  Operation,
  addr,
  friendbot,
  send,
  sendCall,
  type Call,
  type RealResult,
} from "./stellar";

export type { Terms };

/** Send a call that may fail, without throwing. An unsent call has no hash. */
export async function attempt(source: Keypair, c: Call): Promise<RealResult> {
  try {
    return await sendCall(source, c);
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    return { ok: false, hash: "", reason, codes: [], value: undefined, at: 0 };
  }
}

export async function deployEnv() {
  const [issuer, seller, buyerA, buyerB, stranger] = await Promise.all([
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

  return {
    ...d,
    issuerKey: issuer,
    seller,
    buyerA,
    buyerB,
    stranger,
    admit,
    list: async (t: Terms): Promise<number> =>
      Number((await sendCall(seller, listCall(stub, t))).value),
    bid: (id: number, b: Keypair, n: bigint) =>
      attempt(b, bidCall(stub, id, b.publicKey(), n)),
    accept: (id: number) => sendCall(seller, saleCall(stub, "accept", id)),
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
  };
}

export type Env = Awaited<ReturnType<typeof deployEnv>>;

