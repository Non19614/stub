// A bid that comes from another chain, as a visitor sees it: USDC leaves Arc, arrives on
// Stellar and buys. Then strangers try to have it delivered to, or paid for, themselves.
//
// Run: npm run build && npm start, then: npx tsx tests/live/arc.ts [url]

import { chromium, type Page } from "playwright-core";
import deployment from "../../deployment.json";
import { bidCall, readSale } from "../../lib/calls";
import { LOWEST } from "../../lib/demo";
import { ARC_BID, FROM_ARC, USDC } from "../../lib/money";
import { askText, type Ask } from "../../lib/request";
import { NETWORK, Transaction, balance, sendCall, submit } from "../../lib/stellar";
import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
let failed = 0;
const check = (what: string, ok: boolean): void => {
  if (!ok) failed++;
  console.log(`  ${ok ? "ok    " : "FAILED"} ${what}`);
};
const at = async (page: Page, phase: string): Promise<void> => {
  await page.waitForSelector(`[data-phase="${phase}"][data-busy="false"], [role=alert].error`, { timeout: 150_000 });
  const e = page.locator("[role=alert].error p");
  if (await e.count()) throw new Error(`${phase}: ${await e.first().innerText()}`);
};

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await (await browser.newContext()).newPage();
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${URL}/buy`, { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "USDC From Arc" }).check();
  await page.getByRole("button", { name: "Bid 0.08 USDC from Arc" }).click();
  await at(page, "bought");
  const id = Number(await page.locator("[data-sale]").getAttribute("data-sale"));
  const s = (await readSale(deployment.stub, id))!;
  check(`sale ${id} was bought with Circle's USDC, in the USDC fund`, s.cash === USDC && s.fund === FROM_ARC.fund && s.stage === "sold");
  const links = await page.locator(".fold a").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  const arc = links.find((l) => l.includes("explorer.testnet.arc.io")) ?? "";
  check(`the page links the transaction on Arc: ${arc}`, /0x[0-9a-f]{64}$/.test(arc));
  check(`and the ones on Stellar (${links.length - 1})`, links.length === 6);
  await page.getByRole("button", { name: "Fund pays 100%" }).click();
  await at(page, "paid");
  const title = await page.locator("h1").innerText();
  check(`the page says: ${title}`, title.startsWith("You made 0.01"));
  const done = (await readSale(deployment.stub, id))!;
  check("the buyer holds what the contract paid", (await balance(USDC, s.claim)) === done.paidIn - done.toSeller);
  console.log(`  start to finish: ${Number(await page.locator("[data-seconds]").getAttribute("data-seconds")).toFixed(1)}s`);
  await page.getByRole("button", { name: "Try another bid" }).click();
  check("then the page is back to its usual bid", await page.getByRole("button", { name: "Bid 80.00 TUSD" }).isVisible());

  // --- strangers ---
  const v = new Visitor(URL);
  await v.start();
  const ready = await v.ask("ready");
  if (ready.body.xdr) {
    const tx = new Transaction(ready.body.xdr, NETWORK);
    tx.sign(v.key); // it now accepts USDC, which only the wallet can say
    const r = await submit(tx);
    check(`a wallet from the Sell page can take USDC ${r.ok ? "" : r.reason.slice(0, 120)}`, r.ok);
  }
  const arrive = async (hash: string) => {
    const ask: Ask = { step: "arrive", pub: v.key.publicKey(), sale: 0, percent: 0, expires: Math.floor(Date.now() / 1000) + 60, call: hash };
    const sig = Buffer.from(v.key.sign(Buffer.from(askText(ask)))).toString("base64");
    const r = await fetch(`${URL}/api/demo`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...ask, sig, ticket: v.ticket }) });
    return { status: r.status, body: (await r.json()) as Record<string, string> };
  };
  const refuse = (what: string, r: { status: number; body: Record<string, string> }) =>
    check(`refused ${r.status}: ${what}: ${r.body.error ?? r.body.hash}`, r.status >= 400);
  refuse("a stranger has the visitor's USDC delivered", await arrive(arc.split("/").at(-1)!));
  refuse("something that is not a transaction", await arrive("0x1234"));
  refuse("our buyer on Arc pays for the visitor's sale again", await v.ask("burn", id));
  const usual = await v.ask("offer");
  refuse("our buyer on Arc pays for a sale in the other money", await v.ask("burn", Number(usual.body.id)));
  // That sale took the test seller's shares. The page asks for more first, and so do we.
  const more = await v.ask("ready");
  if (more.body.xdr) await submit(new Transaction(more.body.xdr, NETWORK));
  const mine = await v.ask("offerusdc");
  check(`the test seller lists one in USDC: ${mine.body.id ?? mine.body.error}`, mine.status === 200);
  const [one, two] = await Promise.all([v.ask("burn", Number(mine.body.id)), v.ask("burn", Number(mine.body.id))]);
  check("asked twice at once, it pays once", one.status === 200 && one.body.hash === two.body.hash);
  const first = await arrive(one.body.hash!);
  check("the wallet's own USDC is delivered", first.status === 200 && (await balance(USDC, v.key.publicKey())) === ARC_BID);
  const again = await arrive(one.body.hash!);
  check("delivered again, it gives nothing more", again.status === 200 && again.body.hash === "" && (await balance(USDC, v.key.publicKey())) === ARC_BID);
  const third = await v.ask("burn", Number(mine.body.id));
  check("asked once more, it does not pay again", third.status === 200 && third.body.hash === "");

  // Listing for "my own USDC" must not be a way to more of ours than three times.
  const greedy = new Visitor(URL);
  await greedy.start();
  const list = async (step: "offer" | "offerown") => {
    const up = await greedy.ask("ready");
    if (up.body.xdr) {
      const tx = new Transaction(up.body.xdr, NETWORK);
      if (tx.operations.some((o) => o.source === greedy.key.publicKey())) tx.sign(greedy.key);
      const r = await submit(tx);
      if (!r.ok) throw new Error(`ready: ${r.reason.slice(0, 200)}`);
    }
    const r = await greedy.ask(step);
    if (r.status !== 200) throw new Error(`${step}: ${r.body.error}`);
    return Number(r.body.id);
  };
  for (let i = 0; i < 3; i++) {
    const sale = await list("offer");
    await sendCall(greedy.key, bidCall(deployment.stub, sale, greedy.key.publicKey(), LOWEST));
    const r = await greedy.ask("accept", sale);
    if (r.status !== 200) throw new Error(`accept: ${r.body.error}`);
  }
  refuse("our buyer on Arc pays a fourth time, for a sale listed as the visitor's own", await greedy.ask("burn", await list("offerown")));

  check(`no browser errors ${errors.slice(0, 2).join(" ").slice(0, 200)}`, errors.length === 0);
  await browser.close();
  console.log(failed ? `FAILED: ${failed}` : "PASS: a bid came from another chain, and only its owner got the money");
  process.exit(failed ? 1 : 0);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
