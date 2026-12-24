// Four real attempts to take money, signed by the visitor's own wallet and put on
// the testnet ledger even though we know they will be refused.

import deployment from "../deployment.json";
import { listCall, saleCall, settleBySellerCall, transferCall } from "../lib/calls";
import { SHARES, UNIT } from "../lib/demo";
import { addr, forceTx, simulate, u32, type Call, type RealResult } from "../lib/stellar";
import * as me from "./wallet";

const { stub, fakeFund, shares, cash } = deployment;
const read = (fn: string, ...args: Call["args"]): Call => ({ contract: stub, fn, args });

export interface Attack {
  key: string;
  title: string;
  plan: string;
  button: string;
  /** Needs a sale that is sold and waiting for the fund. */
  needsSale: boolean;
  why: string;
  /** The refusal must be this one: a contract error number, or a missing signature. */
  expect: number | "auth";
  go: (sale: number) => Promise<RealResult>;
}

/** Send `call` for real, naming the ledger entries that `like` reads. */
async function send(call: Call, like: Call): Promise<RealResult> {
  const key = me.wallet();
  return forceTx(key, call, await simulate(key.publicKey(), like));
}

export const ATTACKS: Attack[] = [
  {
    key: "fake",
    title: "List a fake fund",
    plan: "Sell shares through a fund contract that nobody approved, so you control the payout.",
    button: "List the fake fund",
    needsSale: false,
    why: "The contract only accepts funds on its approved list.",
    expect: 10,
    go: () =>
      send(
        listCall(stub, me.terms(fakeFund)),
        read("is_approved", addr(fakeFund), addr(shares), addr(cash)),
      ),
  },
  {
    key: "grab",
    title: "Grab a later payment",
    plan: "Move 1 TUSD, held in the contract for other people, straight to your wallet.",
    button: "Take 1 TUSD",
    needsSale: false,
    why: "Only the contract can move money it holds, and it did not agree.",
    expect: "auth",
    go: () => {
      const call = transferCall(cash, stub, me.wallet().publicKey(), UNIT);
      return send(call, call);
    },
  },
  {
    key: "early",
    title: "Take the shares back early",
    plan: "You sold them and have the cash. Cancel the sale to get the shares back too.",
    button: "Cancel the sale",
    needsSale: true,
    why: "A sale cannot be cancelled once an offer is accepted.",
    expect: 4,
    go: (sale) => send(saleCall(stub, "cancel", sale), read("owed", u32(sale))),
  },
  {
    key: "soon",
    title: "Cash out too soon",
    plan: "Cash the locked shares out yourself, before the date both sides agreed.",
    button: "Cash out now",
    needsSale: true,
    why: "The seller may not cash out before the agreed date.",
    expect: 7,
    go: (sale) => send(settleBySellerCall(stub, sale, SHARES, 1n), read("owed", u32(sale))),
  },
];

export const asExpected = (a: Attack, r: RealResult): boolean =>
  a.expect === "auth" ? /invalid_action|"auth"|Auth/.test(r.reason) : r.codes.includes(a.expect);

