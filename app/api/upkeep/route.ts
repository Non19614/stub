// The server's regular check. It restarts the buyer's interest on every sale whose
// fund has shut, then tops up the demo's own accounts. It takes no input and acts
// only when something is needed, so it is safe for anyone to call.

import { keepMarket } from "../../../lib/house";
import { keepPool } from "../../../lib/pool-keeper";
import { restartInterest, topUp } from "../../../lib/upkeep";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

let running: Promise<object> | null = null;

async function run(): Promise<object> {
  const restarted = await restartInterest();
  return { restarted, topUp: await topUp(), market: await keepMarket(), pool: await keepPool() };
}

export async function GET(): Promise<Response> {
  try {
    running ??= run().finally(() => (running = null));
    return Response.json(await running);
  } catch (e) {
    console.error("upkeep failed:", e instanceof Error ? e.message.slice(0, 500) : "unknown");
    return Response.json({ error: "The check did not finish." }, { status: 502 });
  }
}
