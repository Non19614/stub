// Says which sales on the Market page are ours, and opens one if too few are open. It
// takes no input and does nothing when nothing is missing, so anyone may call it.

import { keepMarket, type Market } from "../../../lib/house";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

let running: Promise<Market> | null = null;

export async function GET(): Promise<Response> {
  try {
    running ??= keepMarket().finally(() => (running = null));
    return Response.json(await running);
  } catch (e) {
    console.error("market failed:", e instanceof Error ? e.message.slice(0, 500) : "unknown");
    return Response.json({ error: "Our test seller did not answer." }, { status: 502 });
  }
}
