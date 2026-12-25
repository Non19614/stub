// Page "Buy", as a visitor uses it, on testnet: real bids that win, tie or lose, and
// strangers who try to use somebody else's purchase through our server.
//
// Run: npm run build && npm start, then: npx tsx tests/live/buy.ts [url]

import { chromium, type Page } from "playwright-core";
import deployment from "../../deployment.json";
import { bidCall, readBest, readCredit, readSale, withdrawCall } from "../../lib/calls";
import { RATE_BPS, SELLER_BPS, SHARES, UNIT, money } from "../../lib/demo";
import { quote } from "../../lib/quote";
import { NETWORK, Transaction, balance, sendCall, submit } from "../../lib/stellar";
import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
const LONG = { timeout: 120_000 };
let failed = 0;
const check = (what: string, ok: boolean): void => {
  if (!ok) failed++;
  console.log(`  ${ok ? "ok    " : "FAILED"} ${what}`);
};
const at = (page: Page, phase: string) =>
  page.waitForSelector(`[data-phase="${phase}"][data-busy="false"]`, LONG);
const cash = (who: string): Promise<bigint> => balance(deployment.cash, who);

async function buy(page: Page, bid: number, percent: number): Promise<number> {
  await page.locator('input[type="range"]').fill(String(bid));
  await page.getByRole("button", { name: `Bid ${bid}.00 TUSD` }).click();
  await at(page, "bought");
  const id = Number(await page.locator("[data-sale]").getAttribute("data-sale"));
  const me = await page.evaluate(() => localStorage.getItem("stub_wallet") !== null);
  const s = (await readSale(deployment.stub, id))!;
  check(`sale ${id}: sold for ${bid}, and the shares are locked`, me && s.stage === "sold" && s.left === SHARES);
  await page.getByRole("button", { name: `Fund pays ${percent}%` }).click();
  await at(page, "paid");
  const done = (await readSale(deployment.stub, id))!;
  const got = done.paidIn - done.toSeller;
  // Seconds of interest only, so within a cent of the contract's formula.
  const want = quote(BigInt(bid) * UNIT, RATE_BPS, SELLER_BPS, 0, (SHARES * BigInt(percent)) / 100n).buyer;
  check(`fund paid ${percent}%: got ${money(got)}, expected ${money(want)}`, got - want >= 0n && got - want < UNIT / 100n);
  const title = await page.locator("h1").innerText();
  check(`the page says: ${title}`, got < BigInt(bid) * UNIT ? title.startsWith("You lost") : title.startsWith("You made"));
  return id;
}

/** As the page does: the wallet signs if the transaction speaks for it, then it is sent. */
async function signed(v: Visitor, raw: string): Promise<void> {
  const tx = new Transaction(raw, NETWORK);
  if (tx.operations.some((o) => o.source === v.key.publicKey())) tx.sign(v.key);
  const r = await submit(tx);
  if (!r.ok) throw new Error(`setup failed: ${r.reason}`);
}

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await (await browser.newContext()).newPage();
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${URL}/buy`, { waitUntil: "networkidle" });
  await buy(page, 80, 100);
  console.log(`  first purchase, start to finish: ${Number(await page.locator("[data-seconds]").getAttribute("data-seconds")).toFixed(1)}s`);
  await page.getByRole("button", { name: "Try another bid" }).click();
  await buy(page, 95, 38);
  await page.getByRole("button", { name: "Try another bid" }).click();

  // A purchase left half-way is found again.
  await page.getByRole("button", { name: /^Bid [\d.]+ TUSD$/ }).click();
  await at(page, "bought");
  await page.reload({ waitUntil: "networkidle" });
  await at(page, "bought");
  check("a reload finds the purchase again", true);
  const id = Number(await page.locator("[data-sale]").getAttribute("data-sale"));
  const victim = (await readSale(deployment.stub, id))!.claim;

  // Strangers, through our server.
  const stranger = new Visitor(URL);
  await stranger.start();
  const refuse = async (what: string, step: "open" | "accept" | "cashout" | "bid2", ticket?: string): Promise<void> => {
    const mine = stranger.ticket;
    if (ticket !== undefined) stranger.ticket = ticket;
    const r = await stranger.ask(step, id, 38);
    stranger.ticket = mine;
    check(`refused ${r.status}: ${what}: ${r.body.error ?? r.body.hash}`, r.status >= 400);
  };
  const theirs = (await page.evaluate(() => localStorage.getItem("stub_ticket"))) ?? "";
  await refuse("a stranger opens the fund at 38% for this purchase", "open");
  await refuse("a stranger has the test seller accept", "accept");
  await refuse("a stranger cashes it out", "cashout");
  await refuse("the same with the buyer's own ticket", "open", theirs);
  check("the claim still belongs to the buyer", (await readSale(deployment.stub, id))!.claim === victim);

  // The buyer's own wallet cannot have the test seller accept a sale nobody bid on, or
  // use the seller's steps on it.
  const v = new Visitor(URL);
  await v.start();
  const first = await v.ask("ready");
  check("a wallet that sells can also buy", first.status === 200);
  const pub = v.key.publicKey();
  if (first.body.xdr) await signed(v, first.body.xdr);
  check("it has 100 test TUSD, and no more", (await cash(pub)) === 100n * UNIT);
  const twice = await v.ask("ready");
  check("asking again gives nothing more", twice.status === 200 && twice.body.xdr === "");
  const [a, b] = [await v.ask("offer"), await v.ask("offer")];
  check(`asking twice gives one sale: ${a.body.id} and ${b.body.id}`, a.status === 200 && a.body.id === b.body.id);
  const none = await v.ask("accept", Number(a.body.id));
  check(`refused ${none.status}: accept before any bid: ${none.body.error}`, none.status === 409);
  const bid2 = await v.ask("bid2", Number(a.body.id));
  check(`refused ${bid2.status}: our test buyer bids on it`, bid2.status === 403);
  check("nobody has bid on it", (await readBest(deployment.stub, Number(a.body.id))) === null);

  // Somebody outbids the visitor before the test seller has accepted.
  const sale = Number(a.body.id);
  await sendCall(v.key, bidCall(deployment.stub, sale, pub, 80n * UNIT));
  const other = new Visitor(URL);
  await other.start();
  const money2 = await other.ask("ready");
  if (money2.body.xdr) await signed(other, money2.body.xdr);
  await sendCall(other.key, bidCall(deployment.stub, sale, other.key.publicKey(), 90n * UNIT));
  const lost = await v.ask("accept", sale);
  check(`refused ${lost.status}: accept after being outbid: ${lost.body.error}`, lost.status === 409);
  check("the outbid money is waiting for its owner", (await readCredit(deployment.stub, deployment.cash, pub)) === 80n * UNIT);
  await sendCall(v.key, withdrawCall(deployment.stub, deployment.cash, pub));
  check("and it comes back in full", (await cash(pub)) === 100n * UNIT);
  const more = await v.ask("ready");
  if (more.body.xdr) await signed(v, more.body.xdr);
  const next = await v.ask("offer");
  check(`the visitor gets another sale: ${next.body.id}`, next.status === 200 && Number(next.body.id) !== sale);

  check(`no browser errors ${errors.slice(0, 2).join(" ")}`, errors.length === 0);
  await browser.close();
  console.log(failed ? `FAILED: ${failed}` : "PASS: buying works, and only for the buyer");
  process.exit(failed ? 1 : 0);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
