// What the visitor's wallet signs when it asks our server for a step. Shared by
// the page and the server, so both build exactly the same text.
//
// It is a plain message, not a transaction: nothing reaches the testnet, and the
// signature cannot be used as one.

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
] as const;
export type StepName = (typeof STEPS)[number];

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
}

export const askText = (a: Ask): string =>
  [
    "Stub test demo request",
    `contract ${deployment.stub}`,
    `step ${a.step}`,
    `wallet ${a.pub}`,
    `sale ${a.sale}`,
    `percent ${a.percent}`,
    `expires ${a.expires}`,
  ].join("\n");
