// Our own sales on the Market page, so that a visitor who comes alone finds something
// to bid on. The page says they are ours. Node only. Safe to run at any time: it looks
// first, and opens one sale at most.

import deployment from "../deployment.json";
import { allowCall, listCall, mayHold, readNextHolder } from "./calls";
import { CASH_CODE, SHARES, SHARE_CODE, UNIT } from "./demo";
import { houseKey, issuerKey, upkeepKey } from "./keys";
import { liveSales, type LiveSale } from "./live";
import { QUARTERLY } from "./quarterly";
import { Asset, Operation, accountExists, balance, callOp, friendbotFor, send, sendList } from "./stellar";

const HOUR = 3_600;
/** What we keep open. The seller's part tells the two apart. */
export const OURS = [
  { lowest: 60n * UNIT, sellerBps: 5_000, rateBps: 1_000 },
  { lowest: 70n * UNIT, sellerBps: 3_000, rateBps: 500 },
] as const;

/** Which of ours is not open, or closes within a day. */
export const missing = (open: LiveSale[], seller: string, now: number) =>
  OURS.filter(
    (o) => !open.some((s) => s.stage === "open" && s.seller === seller && s.sellerBps === o.sellerBps && s.closes > now + 24 * HOUR),
  );

/** The account, its permission to hold the test assets, and enough shares for a few sales. */
async function setUp(): Promise<void> {
  const [house, issuer] = [houseKey(), issuerKey()];
  const me = house.publicKey();
  if (!(await accountExists(me))) await friendbotFor(me);
  if ((await balance(deployment.shares, me).catch(() => 0n)) >= SHARES) return;
  const [shares, cash] = [new Asset(SHARE_CODE, issuer.publicKey()), new Asset(CASH_CODE, issuer.publicKey())];
  const source = issuer.publicKey();
  const ops = [shares, cash].flatMap((asset) => [
    Operation.changeTrust({ asset }),
    Operation.setTrustLineFlags({ source, trustor: me, asset, flags: { authorized: true } }),
  ]);
  const amount = ((SHARES * 10n) / UNIT).toString();
  await send(house, [...ops, Operation.payment({ source, destination: me, asset: shares, amount })], {
    soroban: false,
    signers: [house, issuer],
  });
}

export interface Market {
  /** Our seller's address, so that the page can say which sales are ours. */
  seller: string;
  /** The sale just opened, or 0. */
  opened: number;
  /** Another one is still missing. */
  more: boolean;
}

export async function keepMarket(): Promise<Market> {
  const house = houseKey();
  const seller = house.publicKey();
  if (!QUARTERLY) return { seller, opened: 0, more: false };
  const now = Math.floor(Date.now() / 1000);
  const [next, ...rest] = missing(await liveSales(deployment.stub), seller, now);
  if (!next) return { seller, opened: 0, more: false };

  await setUp();
  const { stub, shares, cash } = deployment;
  const holder = await readNextHolder(stub, seller);
  const [sender, issuer] = [upkeepKey(), issuerKey()];
  for (const token of [shares, cash]) {
    if (await mayHold(token, holder)) continue;
    await send(sender, callOp(allowCall(token, holder, true), undefined, issuer.publicKey()), { signers: [sender, issuer] });
  }
  const bidsClose = now + 7 * 24 * HOUR;
  const terms = { seller, fund: QUARTERLY, shares, cash, count: SHARES, ...next, bidsClose, sellerCutoff: bidsClose + 24 * HOUR };
  const r = await sendList(house, listCall(stub, terms));
  return { seller, opened: Number(r.value), more: rest.length > 0 };
}
