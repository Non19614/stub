// The server's own checks, on testnet: it restarts a buyer's interest when the
// fund shuts, and it refills the demo's accounts. Needs .env for the refill part.
//
// Run: npm start in one window, then: npx tsx tests/live/upkeep.ts [url]

import { existsSync } from "node:fs";
import deployment from "../../deployment.json";
import { allowCall, listCall, readCredit, readOwed, readSale, saleCall } from "../../lib/calls";
import { SHARES, UNIT } from "../../lib/demo";
import { M2 } from "../../lib/m2";
import { buyerKey, issuerKey } from "../../lib/keys";
import { balance, sendCall, sendList } from "../../lib/stellar";
import { LEVELS, topUp } from "../../lib/upkeep";
import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");

function check(what: string, ok: boolean): void {
  console.log(`  ${ok ? "ok" : "FAILED"}: ${what}`);
  if (!ok) process.exit(1);
}

async function interest(): Promise<void> {
  const v = new Visitor(URL);
  const { stub, fund, shares, cash } = deployment;
  check("visitor set up", (await v.start()).result?.ok === true);
  if (M2) check("sale approved", (await v.ask("approve")).status === 200);
  const now = Math.floor(Date.now() / 1000);
  const listed = await sendList(
    v.key,
    listCall(stub, {
      ...{ seller: v.key.publicKey(), fund, shares, cash, count: SHARES },
      ...{ lowest: 70n * UNIT, rateBps: 1000, sellerBps: 5000 },
      ...{ bidsClose: now + 3600, sellerCutoff: now + 7200 },
    }),
  );
  const sale = Number(listed.value);
  check(`sale ${sale}: test buyer bid`, (await v.ask("bid2", sale)).status === 200);
  await sendCall(v.key, saleCall(stub, "accept", sale));
  check("fund opened", (await v.ask("open", sale, 100)).status === 200);
  await sendCall(v.key, saleCall(stub, "mark_payable", sale));
  const whileOpen = (await (await fetch(`${URL}/api/upkeep`)).json()) as { restarted: number[] };
  check("the check leaves an open fund alone", !whileOpen.restarted.includes(sale));
  check("fund shut", (await v.ask("shut", sale, 100)).status === 200);
  const before = await readOwed(stub, sale);
  check("interest is stopped although the fund is shut", before.payable && !before.fundOpen);
  const ran = (await (await fetch(`${URL}/api/upkeep`)).json()) as { restarted: number[] };
  check(`the check restarted ${JSON.stringify(ran.restarted)}`, ran.restarted.includes(sale));
  check("interest is running again", !(await readOwed(stub, sale)).payable);
  if (!M2) return;
  // The same when the fund is open but the issuer freezes the shares.
  check("fund opened again", (await v.ask("open", sale, 100)).status === 200);
  await sendCall(v.key, saleCall(stub, "mark_payable", sale));
  const at = (await readSale(stub, sale))!.holder;
  await sendCall(issuerKey(), allowCall(shares, at, false));
  const froze = (await (await fetch(`${URL}/api/upkeep`)).json()) as { restarted: number[] };
  check("frozen: the check restarted it although the fund is open", froze.restarted.includes(sale));
  await sendCall(issuerKey(), allowCall(shares, at, true));
}

async function refills(): Promise<void> {
  const { stub, cash, fund } = deployment;
  const who = [buyerKey(1).publicKey(), buyerKey(2).publicKey(), fund];
  const held = await Promise.all(who.map((w) => balance(cash, w)));
  const credit = await readCredit(stub, cash, who[0]!);
  // Pretend everything is low, by asking for a little more than is there now.
  const did = await topUp({
    ...LEVELS,
    ...{ buyerLow: held[0]! + held[1]! + 10_000_000n * UNIT, buyerRefill: 5n * UNIT },
    ...{ fundLow: held[2]! + 10_000_000n * UNIT, fundRefill: 7n * UNIT, creditHigh: 1n },
  });
  console.log(`  did: ${did.join("; ")}`);
  const after = await Promise.all(who.map((w) => balance(cash, w)));
  check(
    "test buyer 1 got the refill and the credit",
    after[0]! >= held[0]! + 5n * UNIT + (credit > 0n ? UNIT : 0n),
  );
  check("test buyer 2 was refilled", after[1]! > held[1]!);
  check("the test fund was refilled", did.some((d) => d.includes("test fund")));
  const quiet = await topUp();
  check(`at normal levels it does nothing: ${JSON.stringify(quiet)}`, quiet.length === 0);
}

async function main(): Promise<void> {
  await interest();
  await refills();
  console.log("PASS: interest check and refills");
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 400) : e);
  process.exit(1);
});
