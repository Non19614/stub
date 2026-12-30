// Keeps the live demo's records from being archived. See lib/keep.ts.
//
// Run: npm run keep            look, and pay for more time where it is short
//      npm run keep -- look    only look; fails if anything is short

import { readFileSync } from "node:fs";
import type { Deployment } from "../lib/deploy";
import { claims, essentials, extend, lives, sales } from "../lib/keep";
import { linuxHashes } from "../lib/linux-build";
import { USDC } from "../lib/money";
import { txLink } from "../lib/stellar";

const DAY = (24 * 3600) / 5; // ledgers, at one every 5 seconds
const SHORT = 30 * DAY;
const LONG = 90 * DAY;

async function main(): Promise<void> {
  const d = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
  const must = essentials(d, linuxHashes().values(), USDC);
  const all = [...must, ...(await sales(d.stub)), ...(await Promise.all([d.pool, d.stuckPool, d.pool60].flatMap((p) => (p ? [claims(p)] : [])))).flat()];
  const now = await lives(all);
  const found = new Set(now.map((l) => l.key.toXDR("base64")));
  const missing = must.filter((k) => !found.has(k.toXDR("base64"))).length;
  const short = now.filter((l) => l.left < SHORT);
  const least = (ls: { left: number }[]) => (Math.min(...ls.map((l) => l.left)) / DAY).toFixed(1);
  console.log(`${now.length} records of the live demo. The shortest has ${least(now)} days left; ${short.length} have under 30.`);
  if (missing) throw new Error(`${missing} record(s) the demo needs were not found`);
  if (short.length === 0) return console.log("PASS: nothing is about to be archived");
  if (process.argv[2] === "look") throw new Error("some records are short. Run: npm run keep");
  for (const h of await extend(short.map((l) => l.key), LONG)) console.log(`paid for more: ${txLink(h)}`);
  const after = await lives(all);
  console.log(`Now the shortest has ${least(after)} days left.`);
  if (after.some((l) => l.left < SHORT)) throw new Error("some are still short");
  console.log("PASS: nothing is about to be archived");
}

main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
