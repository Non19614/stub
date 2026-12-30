// What the visitor's wallet signs when it asks our server for a step. Shared by
// the page and the server, so both build exactly the same text.
//
// It is a plain message, not a transaction: nothing reaches the testnet, and the
// signature cannot be used as one.

import { hash } from "@stellar/stellar-sdk";
import deployment from "../deployment.json";

export const STEPS = [
  "prepare",
  "approve",
  "bid1",
  "bid2",
  "open",
  "shut",
  "cashout",
  // For somebody who buys: get test cash, and our test seller lists and accepts.
  "ready",
  "offer",
  "accept",
  // For a passkey wallet: we pay for making it, and for the calls it has signed.
  "passkey",
  "relay",
  // For a bid that comes from another chain: list a sale in USDC, for our test
  // buyer on Arc or for the visitor's own wallet there, send ours, and deliver either.
  "offerusdc",
  "offerown",
  "burn",
  "arrive",
  // For the lenders' pool: a wallet that can take its USDC, and some to lend.
  "now",
  "gift",
  // For a visitor who opens a pool for a fund of their own: its shares, our approval and the
  // first cash. Then shares for somebody who holds them, and cash for the fund to pay with.
  "found",
  "join",
  "ownshares",
  "ownapprove",
  "owncash",
] as const;
export type StepName = (typeof STEPS)[number];
/** Steps about something that is sent along as text: a transaction on Arc, a name, or a pool. */
export const WITH_TEXT: readonly StepName[] = ["arrive", "found", "join", "ownshares", "ownapprove", "owncash"];

/** A request is valid for this long after it is signed. */
export const EXPIRES_SECS = 60;

export interface Ask {
  step: StepName;
  pub: string;
  /** 0 when the step is not about a sale. */
  sale: number;
  /** 0 when the step is not about a payout. */
  percent: number;
  /** Unix seconds. */
  expires: number;
  /** For "passkey" and "relay": the fingerprint of the call that is sent along. For WITH_TEXT: that text. */
  call?: string;
}

/** A call and the wallet's permission for it, both as the network encodes them. */
export interface Signed {
  func: string;
  auth: string[];
}
export const markOf = (s: Signed): string =>
  Array.from(hash(new TextEncoder().encode(JSON.stringify([s.func, s.auth]))), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

export const askText = (a: Ask): string =>
  [
    "Stub test demo request",
    `contract ${deployment.stub}`,
    `step ${a.step}`,
    `wallet ${a.pub}`,
    `sale ${a.sale}`,
    `percent ${a.percent}`,
    `expires ${a.expires}`,
    ...(a.call ? [`call ${a.call}`] : []),
  ].join("\n");
