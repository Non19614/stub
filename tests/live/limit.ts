// A network address gets a fixed number of new test wallets a day. Every wallet
// here is new and sends no cookies, so only the ledger can be counting.
//
// Run against a server started with NEW_VISITORS_PER_ADDRESS=3:
//   npx tsx tests/live/limit.ts [url]

import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
const LIMIT = 3;

async function main(): Promise<void> {
  const ip = `test-${Math.random().toString(36).slice(2)}`;
  // Twice as many as allowed, all at once: a race must not let extra ones in.
  const rush = await Promise.all(
    Array.from({ length: LIMIT * 2 }, () => new Visitor(URL, ip).start()),
  );
  let made = rush.filter((r) => r.result?.ok).length;
  console.log(`  ${LIMIT * 2} at once: ${made} got a wallet`);
  for (let i = 0; i < LIMIT + 1 && made < LIMIT; i++) {
    if ((await new Visitor(URL, ip).start()).result?.ok) made++;
  }
  const next = (await new Visitor(URL, ip).start()).answer;
  console.log(`  then one more: ${next.status} ${next.body.error ?? "allowed"}`);
  const other = await new Visitor(URL, `${ip}-other`).start();
  console.log(`  another address: ${other.result?.ok ? "allowed" : "refused"}`);
  const ok = made === LIMIT && next.status === 429 && other.result?.ok === true;
  console.log(ok ? `PASS: exactly ${LIMIT} wallets for one address` : `FAILED: ${made} wallets`);
  process.exit(ok ? 0 : 1);
}

void main();
