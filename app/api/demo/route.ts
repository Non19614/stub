import { after } from "next/server";
import {
  Refusal,
  acceptSale,
  approveHolder,
  bid,
  cashOut,
  deliver,
  giveUsdc,
  makeWallet,
  offerSale,
  prepare,
  readAsk,
  relay,
  sendFromArc,
  setFund,
} from "../../../lib/server";
import { approveOwn, found, fundCash, join, ownShares } from "../../../lib/own-server";
import { FROM_ARC } from "../../../lib/money";
import { keepPool } from "../../../lib/pool-keeper";
import { topUp } from "../../../lib/upkeep";

export const runtime = "nodejs";
export const maxDuration = 60;

/** On Vercel this header is written by the platform, so it cannot be faked. */
const addressOf = (req: Request): string =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

let lastTopUp = 0;
/** After the visitor has their answer, at most once every five minutes. */
function topUpLater(): void {
  if (Date.now() - lastTopUp < 300_000) return;
  lastTopUp = Date.now();
  for (const work of [topUp, keepPool]) after(() => work().then(say, (e: unknown) => say([`failed: ${short(e)}`])));
}
const say = (did: string[]): void => {
  if (did.length) console.log("top-up:", did.join("; "));
};
const short = (e: unknown): string => (e instanceof Error ? e.message.slice(0, 500) : "unknown");

async function handle(req: Request): Promise<object> {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object") throw new Refusal("Bad request.");
  const ask = readAsk(body as Record<string, unknown>);
  const { ticket, signed } = body as { ticket?: unknown; signed?: unknown };
  switch (ask.step) {
    case "prepare":
      return prepare(ask.pub, addressOf(req), ticket);
    case "now": {
      const made = await prepare(ask.pub, addressOf(req), ticket, false, true);
      topUpLater(); // the pool's own work: this visitor asks us for little else
      return made;
    }
    case "gift":
      return { hash: await giveUsdc(ask, ticket) };
    case "found":
      return found(ask, ticket);
    case "join": {
      const hash = await join(ask, ticket);
      topUpLater();
      return { hash };
    }
    case "ownshares":
      return ownShares(ask, ticket);
    case "ownapprove":
      return { hash: await approveOwn(ask, ticket) };
    case "owncash":
      return { hash: await fundCash(ask, ticket) };
    case "ready":
      return prepare(ask.pub, addressOf(req), ticket, true);
    case "passkey":
      return makeWallet(ask, signed, addressOf(req));
    case "relay":
      return relay(ask, ticket, signed);
    case "offer":
      return offerSale(ask, ticket);
    case "offerusdc":
      return offerSale(ask, ticket, FROM_ARC);
    case "offerown":
      return offerSale(ask, ticket, FROM_ARC, true);
    case "burn":
      return { hash: await sendFromArc(ask, ticket) };
    case "arrive":
      return { hash: await deliver(ask, ticket) };
    case "accept": {
      const hash = await acceptSale(ask, ticket);
      topUpLater(); // this visitor never asks for "cashout"
      return { hash };
    }
    case "approve":
      return { hash: await approveHolder(ask, ticket) };
    case "bid1":
      return { hash: await bid(ask, ticket, 1) };
    case "bid2":
      return { hash: await bid(ask, ticket, 2) };
    case "open":
      return { hash: await setFund(ask, ticket, true) };
    case "shut":
      return { hash: await setFund(ask, ticket, false) };
    case "cashout": {
      const hash = await cashOut(ask, ticket);
      topUpLater();
      return { hash };
    }
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    return Response.json(await handle(req));
  } catch (e) {
    // The time lets a visitor whose clock is wrong sign again correctly.
    const now = Math.floor(Date.now() / 1000);
    if (e instanceof Refusal) {
      return Response.json({ error: e.message, now }, { status: e.status });
    }
    console.error("demo step failed:", short(e));
    return Response.json(
      { error: "The testnet did not accept that step. Please try again." },
      { status: 502 },
    );
  }
}
