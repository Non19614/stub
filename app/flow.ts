// The words for each step, and the steps that both pages run.

import deployment from "../deployment.json";
import { readSale } from "../lib/calls";
import { BIDS, money } from "../lib/demo";
import { M2 } from "../lib/m2";
import type { Plan, Steps } from "./steps";
import * as me from "./wallet";

const words = (key: string, todo: string, doing: string, done: string): Plan => ({
  key,
  todo,
  doing,
  done,
});
/** For visitors who choose their fingerprint or face. */
export const MAKE_WALLET = words(
  "passkey",
  "Make a wallet with your fingerprint or face",
  "Making your wallet",
  "You made a wallet that only your fingerprint or face can use",
);
export const SAY = {
  shares: words("shares", "Get 100 test shares", "Getting 100 test shares", "You got 100 test shares"),
  approve: words(
    "approve",
    "Test issuer approves your sale",
    "The test issuer is approving your sale",
    "The test issuer approved your sale's own holding contract",
  ),
  list: words("list", "Lock your shares", "Locking your shares", "You locked your 100 shares"),
  bid: (n: 1 | 2): Plan =>
    words(
      `bid${n}`,
      `Test buyer ${n} bids`,
      `Test buyer ${n} is bidding`,
      `Test buyer ${n} bid ${money(BIDS[n - 1]!)} TUSD`,
    ),
  accept: words("accept", "Accept 80.00 TUSD", "Accepting 80.00 TUSD", "You accepted 80.00 TUSD"),
  cash: words("cash", "Move the cash", "Moving the cash to you", "80.00 TUSD reached your wallet"),
  open: (p: number): Plan =>
    words("open", `Test fund opens at ${p}%`, `Test fund is opening at ${p}%`, `Test fund opened at ${p}%`),
  cashout: words(
    "cashout",
    "Test buyer 2 cashes out",
    "Test buyer 2 is cashing out",
    "Test buyer 2 cashed out the shares",
  ),
  collect: (amount: string): Plan =>
    words("collect", "Collect your stub", "Collecting your stub", `${amount} TUSD reached your wallet`),
};

/** A sale of this wallet's that has been sold and is waiting for the fund. */
export async function soldSale(steps: Steps): Promise<number> {
  for (const id of [me.breakSale(), me.savedSale()]) {
    if (!id) continue;
    const s = await readSale(deployment.stub, id);
    if (s?.stage === "sold" && s.seller === me.address()) return id;
  }
  await steps.run(SAY.shares, () => me.getShares(true));
  if (M2) await steps.run(SAY.approve, me.approved);
  let id = 0;
  await steps.run(SAY.list, async () => {
    const r = await me.list();
    id = r.id;
    return r.hash;
  });
  await steps.run(SAY.bid(2), async () => (await me.ask("bid2", id)).hash!);
  await steps.run(SAY.accept, () => me.signSale("accept", id));
  me.saveBreakSale(id);
  return id;
}
