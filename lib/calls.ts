// Every call the app and tests make to the Stub contract and the test fund desk,
// plus typed reads. Safe for the browser: no keys, no Node APIs.

import {
  Address,
  addr,
  boolVal,
  i128,
  nativeToScVal,
  u32,
  u64,
  view,
  xdr,
  type Call,
} from "./stellar";
import { POOL_ERRORS } from "./pool";
import type { Split } from "./quote";

/** Error numbers from contracts/sale/src/lib.rs, in plain words. The pool's begin at 101. */
export const STUB_ERRORS: Record<number, string> = {
  ...POOL_ERRORS,
  1: "there is no such sale",
  2: "the terms are not valid",
  3: "the bid is too low",
  4: "the sale is no longer open",
  5: "there is no bid to accept",
  6: "the sale is not in the sold stage",
  7: "it is too early: the seller's cash-out date has not come",
  8: "that is more shares than the sale holds",
  10: "this fund is not on the approved list",
  11: "the closing dates are not allowed",
  12: "the fund is not recorded as open",
  13: "that payout would leave the buyer short",
  15: "the fund is still open",
  16: "the fund would pay nothing",
  17: "the fund would pay less than the minimum asked for",
  18: "the issuer has frozen this sale's shares",
  19: "the issuer has taken back some of this sale's shares",
  20: "the sale is not over yet",
  21: "it was not offered to you",
  22: "it cannot go to that address",
  23: "one of the two wallets is not approved for these assets",
  24: "the numbers have changed since you looked",
};

export interface Terms {
  seller: string;
  fund: string;
  shares: string;
  cash: string;
  count: bigint;
  lowest: bigint;
  rateBps: number;
  sellerBps: number;
  bidsClose: number;
  sellerCutoff: number;
}

function termsScVal(t: Terms): xdr.ScVal {
  return nativeToScVal(
    {
      seller: new Address(t.seller),
      fund: new Address(t.fund),
      shares: new Address(t.shares),
      cash: new Address(t.cash),
      count: t.count,
      lowest: t.lowest,
      rate_bps: t.rateBps,
      seller_bps: t.sellerBps,
      bids_close: BigInt(t.bidsClose),
      seller_cutoff: BigInt(t.sellerCutoff),
    },
    {
      type: {
        seller: ["symbol", "address"],
        fund: ["symbol", "address"],
        shares: ["symbol", "address"],
        cash: ["symbol", "address"],
        count: ["symbol", "i128"],
        lowest: ["symbol", "i128"],
        rate_bps: ["symbol", "u32"],
        seller_bps: ["symbol", "u32"],
        bids_close: ["symbol", "u64"],
        seller_cutoff: ["symbol", "u64"],
      },
    },
  );
}

export const listCall = (stub: string, t: Terms): Call => ({
  contract: stub,
  fn: "list",
  args: [termsScVal(t)],
});
export const bidCall = (stub: string, id: number, buyer: string, cash: bigint): Call => ({
  contract: stub,
  fn: "bid",
  args: [u32(id), addr(buyer), i128(cash)],
});
export const settleCall = (stub: string, id: number, n: bigint, min: bigint): Call => ({
  contract: stub,
  fn: "settle",
  args: [u32(id), i128(n), i128(min)],
});
export const settleBySellerCall = (stub: string, id: number, n: bigint, min: bigint): Call => ({
  contract: stub,
  fn: "settle_by_seller",
  args: [u32(id), i128(n), i128(min)],
});
/** `accept`, `cancel`, `mark_payable` and `mark_closed` take only the sale id. */
export const saleCall = (
  stub: string,
  fn: "accept" | "cancel" | "mark_payable" | "mark_closed",
  id: number,
): Call => ({ contract: stub, fn, args: [u32(id)] });
export const withdrawCall = (stub: string, token: string, who: string): Call => ({
  contract: stub,
  fn: "withdraw",
  args: [addr(token), addr(who)],
});
export const approvalCall = (
  stub: string,
  fn: "approve" | "revoke",
  fund: string,
  shares: string,
  cash: string,
): Call => ({ contract: stub, fn, args: [addr(fund), addr(shares), addr(cash)] });
export const transferCall = (token: string, from: string, to: string, n: bigint): Call => ({
  contract: token,
  fn: "transfer",
  args: [addr(from), addr(to), i128(n)],
});
/** TEST STAND-IN: open or shut the test fund's desk for one sale. */
export const setDeskCall = (fund: string, id: number, open: boolean, rateBps: number): Call => ({
  contract: fund,
  fn: "set",
  args: [u32(id), boolVal(open), i128(BigInt(rateBps))],
});

/** Gap 7: the buyer's claim, or the seller's stub. */
export type Part = "claim" | "stub";
const partVal = (p: Part): xdr.ScVal => u32(p === "claim" ? 0 : 1);
/** Offer a part you own to one wallet. An empty address takes the offer back. */
export const offerCall = (stub: string, id: number, part: Part, to: string): Call => ({
  contract: stub,
  fn: "offer",
  args: [u32(id), partVal(part), to ? addr(to) : xdr.ScVal.scvVoid()],
});
/**
 * Take a part offered to you, if at least `minShares` are still there and the
 * buyer is owed at least (claim) or at most (stub) `owedLimit`.
 */
export const takeCall = (
  stub: string,
  id: number,
  part: Part,
  minShares: bigint,
  owedLimit: bigint,
): Call => ({
  contract: stub,
  fn: "take",
  args: [u32(id), partVal(part), i128(minShares), i128(owedLimit)],
});
export const returnSharesCall = (stub: string, id: number): Call => ({
  contract: stub,
  fn: "return_shares",
  args: [u32(id)],
});
/** The issuer lets one address hold an asset, or freezes it. */
export const allowCall = (token: string, who: string, yes: boolean): Call => ({
  contract: token,
  fn: "set_authorized",
  args: [addr(who), boolVal(yes)],
});

export type Stage = "open" | "sold" | "done";
export interface SaleView {
  seller: string;
  fund: string;
  shares: string;
  cash: string;
  count: bigint;
  /** Lowest first bid. */
  lowest: bigint;
  left: bigint;
  rateBps: number;
  sellerBps: number;
  bidsClose: number;
  sellerCutoff: number;
  stage: Stage;
  acceptedAt: number;
  paidIn: bigint;
  toSeller: bigint;
  /** Gap 4: where this sale's shares are. Empty on the first contract. */
  holder: string;
  /** Gap 7: who owns each part now. */
  claim: string;
  stub: string;
}

export async function readSale(stub: string, id: number): Promise<SaleView | null> {
  const s = (await view(stub, "sale", u32(id))) as {
    t: Record<string, unknown>;
    [k: string]: unknown;
  } | null;
  if (!s) return null;
  const t = s.t;
  return {
    seller: String(t.seller),
    fund: String(t.fund),
    shares: String(t.shares),
    cash: String(t.cash),
    count: BigInt(t.count as bigint),
    lowest: BigInt(t.lowest as bigint),
    left: BigInt(s.left as bigint),
    rateBps: Number(t.rate_bps),
    sellerBps: Number(t.seller_bps),
    bidsClose: Number(t.bids_close),
    sellerCutoff: Number(t.seller_cutoff),
    stage: (["open", "sold", "done"] as const)[Number(s.stage)] ?? "done",
    acceptedAt: Number(s.accepted_at),
    paidIn: BigInt(s.paid_in as bigint),
    toSeller: BigInt(s.to_seller as bigint),
    holder: String(s.holder ?? ""),
    claim: String(s.claim ?? ""),
    stub: String(s.stub ?? t.seller),
  };
}

export interface OwedView {
  principal: bigint;
  interest: bigint;
  total: bigint;
  payable: boolean;
  fundOpen: boolean;
  /** Gap 4: the issuer has frozen the shares. */
  frozen: boolean;
  /** Shares that are really there. Null on the first contract. */
  shares: bigint | null;
}

/** What the buyer is owed now, from the contract. Only valid while sold. */
export async function readOwed(stub: string, id: number): Promise<OwedView> {
  const o = (await view(stub, "owed", u32(id))) as Record<string, unknown>;
  return {
    principal: BigInt(o.principal as bigint),
    interest: BigInt(o.interest as bigint),
    total: BigInt(o.total as bigint),
    payable: Boolean(o.payable),
    fundOpen: Boolean(o.fund_open),
    frozen: Boolean(o.frozen),
    shares: o.shares === undefined ? null : BigInt(o.shares as bigint),
  };
}

export async function readBest(
  stub: string,
  id: number,
): Promise<{ buyer: string; cash: bigint } | null> {
  const b = (await view(stub, "best_bid", u32(id))) as { buyer: string; cash: bigint } | null;
  return b ? { buyer: String(b.buyer), cash: BigInt(b.cash) } : null;
}

/** Where the shares of `seller`'s next sale will be. */
export const readNextHolder = async (stub: string, seller: string): Promise<string> =>
  String(await view(stub, "next_holder", addr(seller)));
export const readOffer = async (stub: string, id: number, part: Part): Promise<string> =>
  String((await view(stub, "offered", u32(id), partVal(part))) ?? "");
export const mayHold = async (token: string, who: string): Promise<boolean> =>
  Boolean(await view(token, "authorized", addr(who)));

export async function readCredit(stub: string, token: string, who: string): Promise<bigint> {
  return BigInt((await view(stub, "credit_of", addr(token), addr(who))) as bigint);
}

export async function readQuote(
  stub: string,
  principal: bigint,
  rateBps: number,
  sellerBps: number,
  elapsed: number,
  received: bigint,
): Promise<Split> {
  const v = (await view(
    stub,
    "quote",
    i128(principal),
    u32(rateBps),
    u32(sellerBps),
    u64(elapsed),
    i128(received),
  )) as [bigint, bigint];
  return { buyer: BigInt(v[0]), seller: BigInt(v[1]) };
}
