// How many transactions does one new visitor's sale take? Sells once through the
// page, then reads every testnet transaction in those ledgers and keeps the ones
// that touch this demo's issuer or contracts. So a transaction that the page does
// not show is counted too. Run it when nobody else is using the demo: others who
// are would be listed as "not this sale".
//
// Run: npx tsx tests/live/count.ts [url]

import { chromium } from "playwright-core";
import deployment from "../../deployment.json";
import { readSale } from "../../lib/calls";
import { Keypair, txLink } from "../../lib/stellar";

const URL = process.argv[2] ?? "http://localhost:3000";
const HORIZON = "https://horizon-testnet.stellar.org";
const RPC = "https://soroban-testnet.stellar.org";

interface Tx {
  txHash: string;
  ledger: number;
  status: string;
}

async function rpc(method: string, params: object): Promise<Record<string, unknown>> {
  const r = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const { result, error } = (await r.json()) as { result: Record<string, unknown>; error?: object };
  if (error) throw new Error(JSON.stringify(error));
  return result;
}
const latest = async (): Promise<number> => Number((await rpc("getLatestLedger", {})).sequence);

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await (await browser.newContext()).newPage();
  const from = await latest();
  await page.goto(URL, { waitUntil: "networkidle" });
  for (const [name, next] of [
    [/^Sell 100/, "offers"],
    [/^Accept/, "stub"],
    [/^Fund pays/, "paid"],
    [/^Collect/, "done"],
  ] as const) {
    await page.getByRole("button", { name }).click({ timeout: 30_000 });
    await page.waitForSelector(`[data-phase="${next}"][data-busy="false"]`, { timeout: 90_000 });
  }
  const shown = new Set<string>();
  for (const a of await page.locator("[data-step] a").all()) {
    shown.add(((await a.getAttribute("href")) ?? "").split("/").pop()!);
  }
  const [secret, id] = await page.evaluate(() => [
    localStorage.getItem("stub_wallet")!,
    Number(localStorage.getItem("stub_sale")),
  ]);
  await browser.close();
  const visitor = Keypair.fromSecret(secret as string).publicKey();
  const { holder } = (await readSale(deployment.stub, id as number))!;
  // Our server may still be tidying up after the last answer.
  await new Promise((r) => setTimeout(r, 20_000));
  const to = await latest();

  const ours = [...Object.values(deployment).map(String), visitor, holder].filter((a) =>
    /^[CG][A-Z2-7]{55}$/.test(a),
  );
  const found: { tx: Tx; text: string }[] = [];
  let read = 0;
  let cursor = "";
  for (let last = from; last <= to; ) {
    const page: object = cursor
      ? { pagination: { cursor, limit: 200 } }
      : { startLedger: from, pagination: { limit: 200 } };
    const r = await rpc("getTransactions", { ...page, xdrFormat: "json" });
    const list = r.transactions as Tx[];
    if (!list.length) break;
    for (const tx of list) {
      last = tx.ledger;
      if (tx.ledger > to) break;
      read++;
      const text = JSON.stringify(tx);
      if (ours.some((a) => text.includes(a))) found.push({ tx, text });
    }
    cursor = String(r.cursor);
  }
  console.log(`sale ${id}: read all ${read} testnet transactions in ledgers ${from} to ${to}`);

  // Whatever names this visitor or this sale's holding contract is part of the
  // sale, and so is anything the page linked.
  const mine = found.filter(
    ({ tx, text }) => shown.has(tx.txHash) || text.includes(visitor) || text.includes(holder),
  );
  const missing = [...shown].filter((h) => !mine.some(({ tx }) => tx.txHash === h));
  for (const { tx } of mine) {
    const ops = (await (
      await fetch(`${HORIZON}/transactions/${tx.txHash}/operations?limit=20`)
    ).json()) as { _embedded?: { records: { type: string }[] } };
    const types = [...new Set(ops._embedded?.records.map((o) => o.type))].join(", ");
    const note = shown.has(tx.txHash) ? "on the page " : "NOT ON PAGE ";
    console.log(`  ${tx.ledger} ${tx.status} ${note} ${types}  ${txLink(tx.txHash)}`);
  }
  const hidden = mine.filter(({ tx }) => !shown.has(tx.txHash)).length;
  for (const { tx } of found.filter((f) => !mine.includes(f))) {
    console.log(`  not this sale: ${tx.ledger} ${txLink(tx.txHash)}`);
  }
  if (missing.length) throw new Error(`the page links ${missing.length} not found on the ledger`);
  console.log(`TOTAL ${mine.length}: ${shown.size} linked on the page, ${hidden} not shown`);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
