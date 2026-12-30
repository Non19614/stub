// A robot that uses the live site as a new visitor: sells, buys, buys with USDC from
// Arc, trades between three browsers, waits out a quarterly fund, sells to the lenders'
// pools in one press, lends, and opens a pool for a fund of its own, by pressing the buttons
// in a real browser. Then it asks the contract, not the page, whether it happened. A failed visit is written down and never tried again.
//
// Run: npm run visit -- [url] [file for the result]

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import deployment from "../deployment.json";
import { nameOf, readOwn } from "../lib/own";
import { readSale } from "../lib/calls";
import { FROM_ARC, USDC } from "../lib/money";
import { UNIT } from "../lib/demo";
import { QUARTERLY } from "../lib/quarterly";
import { BLEND_USDC, GIFT, HAS_POOL, HAS_STUCK, LOWER, OFFERS, STEADY, STUCK, cashNow, ending, paysOf, readPool, readUnits, type Offer } from "../lib/pool";
import { Keypair, balance } from "../lib/stellar";
import type { Check, Run, Visit } from "./record";

const CENT = UNIT / 100n;
const URL = process.argv[2] ?? "https://stub-puce.vercel.app";
const FILE = process.argv[3] ?? "";
const short = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split("\n")[0]!.slice(0, 300);

/** Press a button and wait for the page to reach `next`, or to say what went wrong. */
async function press(page: Page, name: RegExp, next: string, patience = 30_000): Promise<void> {
  const button = page.getByRole("button", { name });
  const said = await button.innerText({ timeout: patience });
  await button.click({ timeout: 30_000 });
  const end = await page.waitForSelector(`[data-phase="${next}"][data-busy="false"], [role=alert].error p`, { timeout: 180_000 });
  if (await end.evaluate((e) => e.tagName === "P")) throw new Error(`after "${said}", the page said: ${await end.innerText()}`);
}
/** The contract's own record: the sale is over, and the buyer's wallet holds its part. */
async function settled(id: number, cash: string): Promise<void> {
  const s = await readSale(deployment.stub, id);
  if (!s) throw new Error(`the contract knows no sale ${id}`);
  if (s.stage !== "done" || s.left !== 0n || s.paidIn <= 0n) throw new Error(`the contract says sale ${id} is ${s.stage}`);
  if (s.cash !== cash) throw new Error(`sale ${id} was paid in other money`);
}

async function sell(page: Page): Promise<number> {
  await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  await press(page, /^Sell 100/, "offers");
  await press(page, /^Accept/, "stub");
  await press(page, /^Fund pays/, "paid");
  await press(page, /^Collect/, "done");
  const id = Number((await page.locator('a[href^="/sale/"]').first().getAttribute("href"))!.split("/").at(-1));
  await settled(id, deployment.cash);
  return id;
}
async function buy(page: Page, usdc: boolean): Promise<number> {
  await page.goto(`${URL}/buy`, { waitUntil: "networkidle" });
  if (usdc) await page.getByRole("radio", { name: "USDC From Arc" }).check();
  await press(page, usdc ? /^Bid [\d.]+ USDC from Arc$/ : /^Bid [\d.]+ TUSD$/, "bought");
  const id = Number(await page.locator("[data-sale]").getAttribute("data-sale"));
  await press(page, /^Fund pays 100%$/, "paid");
  const cash = usdc ? USDC : deployment.cash;
  await settled(id, cash);
  const s = (await readSale(deployment.stub, id))!;
  if (usdc && s.fund !== FROM_ARC.fund) throw new Error(`sale ${id} is not in the USDC fund`);
  if ((await balance(cash, s.claim)) < s.paidIn - s.toSeller) throw new Error(`the buyer of sale ${id} does not hold the payout`);
  return id;
}

/**
 * Three strangers and one sale, each in a browser of their own: one sets the terms, two
 * bid against each other from the link, and nobody here is our test buyer or seller.
 */
async function trade(page: Page): Promise<number> {
  const browser = page.context().browser()!;
  const others = [await browser.newContext(), await browser.newContext()];
  try {
    const [first, second] = [await others[0]!.newPage(), await others[1]!.newPage()];
    await page.goto(`${URL}/market`, { waitUntil: "networkidle" });
    await page.getByLabel(/^Lowest bid/).fill("60");
    await page.getByLabel(/^Your share of the rest/).fill("70");
    await page.getByRole("button", { name: "Open my sale" }).click();
    await page.waitForURL(/\/sale\/\d+$/, { timeout: 180_000 });
    const link = page.url();
    const id = Number(link.split("/").at(-1));

    await bidOn(first, link, "61.5");
    await bidOn(second, link, "82.25");
    // The page of the one who was outbid gives the money back.
    await stepOf(first, /^Collect 61\.50 TUSD$/, "The money reached your wallet");
    await stepOf(page, /^Accept 82\.25 TUSD$/, "You accepted 82.25 TUSD");
    await stepOf(page, /^Open the test fund$/, "Test fund opened at 100%");
    await stepOf(second, /^Cash out for 100\.00 TUSD$/, "You cashed the shares out");
    await stepOf(second, /^Collect 87\.5\d TUSD$/, "The money reached your wallet");
    await stepOf(page, /^Collect 12\.\d\d TUSD$/, "The money reached your wallet");

    await settled(id, deployment.cash);
    const s = (await readSale(deployment.stub, id))!;
    if (new Set([s.seller, s.claim]).size !== 2 || s.sellerBps !== 7_000) throw new Error(`sale ${id} is not the one that was agreed`);
    const buyer = await balance(deployment.cash, s.claim);
    // 100 test TUSD, less the bid, plus the payout.
    if (buyer !== 100n * UNIT - 8_225n * CENT + s.paidIn - s.toSeller) throw new Error(`the buyer of sale ${id} ended with ${buyer}`);
    return id;
  } finally {
    for (const c of others) await c.close();
  }
}
/**
 * A seller stuck in the fund that lets out 40 shares a quarter. They have cash at once,
 * and the buyer, in another browser, waits for the fund's own clock three times.
 */
async function waitOut(page: Page): Promise<number> {
  const other = await page.context().browser()!.newContext();
  try {
    const buyer = await other.newPage();
    await page.goto(`${URL}/market`, { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: "Lets out 40 shares a quarter" }).check();
    await page.getByRole("button", { name: "Open my sale" }).click();
    await page.waitForURL(/\/sale\/\d+$/, { timeout: 180_000 });
    const id = Number(page.url().split("/").at(-1));
    await bidOn(buyer, page.url(), "82");
    await stepOf(page, /^Accept 82\.00 TUSD$/, "You accepted 82.00 TUSD");
    for (const [n, times] of [[40, 1], [40, 2], [20, 1]] as const) {
      await stepOf(buyer, new RegExp(`^Cash out ${n} shares for ${n}\\.00 TUSD$`), `Cashed out ${n} shares`, 120_000, times);
    }
    await stepOf(buyer, /^Collect 91\.\d\d TUSD$/, "The money reached your wallet");
    await stepOf(page, /^Collect 8\.99 TUSD$/, "The money reached your wallet");
    await settled(id, deployment.cash);
    const s = (await readSale(deployment.stub, id))!;
    if (s.fund !== QUARTERLY || s.paidIn !== 100n * UNIT) throw new Error(`sale ${id} was not paid 100 by the quarterly fund`);
    return id;
  } finally {
    await other.close();
  }
}
/** One press: the shares are locked, Blend pays the pool, the pool buys. Then the fund pays, and the stub. */
async function sellTo(page: Page, o: Offer, percent: number): Promise<number> {
  await page.goto(`${URL}/now${o === LOWER ? "?pays=60" : ""}`, { waitUntil: "networkidle" });
  if (OFFERS.length > 1) await page.locator(`label:has-text("${o.kind === "stuck" ? "I am stuck in it" : "It pays on time"}") input`).check();
  const cash = cashNow(o);
  await press(page, new RegExp(`^Sell now for ${(Number(cash) / 1e7).toFixed(2).replace(".", "\\.")} USDC$`), "sold");
  const id = Number(await page.locator("[data-sale]").getAttribute("data-sale"));
  const s = (await readSale(deployment.stub, id))!;
  if (s.stage !== "sold" || s.claim !== o.pool || s.fund !== o.fund) throw new Error(`the pool did not buy sale ${id}`);
  if ((await balance(BLEND_USDC, s.seller)) !== cash) throw new Error(`the seller of sale ${id} was not paid at once`);
  const pays = o.kind === "stuck" ? new RegExp(`^The fund pays ${percent}%$`) : /^The fund is open: collect$/;
  await press(page, pays, "done", 120_000); // the steady fund has a clock of its own
  await settled(id, BLEND_USDC);
  const end = (await readSale(deployment.stub, id))!;
  // The stub is what the page promised, less a little interest for the lenders.
  const hoped = ending(o, percent).stub;
  if (end.toSeller > hoped || end.toSeller < hoped - CENT) throw new Error(`the stub of sale ${id} paid ${end.toSeller}, not about ${hoped}`);
  if ((await balance(BLEND_USDC, s.seller)) !== cash + end.toSeller) throw new Error(`the stub of sale ${id} is not in the seller's wallet`);
  return id;
}
/** Put test USDC in the pool, and take it out. There is no sale, so the number is 0. */
async function lend(page: Page, o: Offer): Promise<number> {
  await page.goto(`${URL}/lend?pays=${paysOf(o)}`, { waitUntil: "networkidle" });
  const p = await readPool(o);
  await stepOf(page, /^Put 10 test USDC in$/, "Your 10 USDC is in the pool, and in Blend");
  const key = await page.evaluate(() => localStorage.getItem("stub_wallet") ?? "");
  const me = Keypair.fromSecret(key).publicKey();
  if ((await readUnits(o, me)) <= 0n) throw new Error("the pool knows nothing of this lender");
  await stepOf(page, /^Take it all out$/, "Your money left Blend and reached your wallet");
  const has = await balance(BLEND_USDC, me);
  // Joining pays for waiting shares at the most they can bring in, and leaving pays what they
  // cost. So a short stay costs exactly this, give or take what others do in the meantime.
  const due = (GIFT * (p.inBlend + p.low)) / (p.inBlend + p.high);
  if ((await readUnits(o, me)) !== 0n || has < due - 5n * CENT || has > GIFT + CENT) throw new Error(`the lender ended with ${has}, not about ${due}`);
  return 0;
}
/**
 * An issuer opens a pool for a fund of their own. Somebody else, in another browser, gets the
 * link and sells there. Then the issuer's own wallet makes the fund pay 80%.
 */
async function ownFund(page: Page): Promise<number> {
  const other = await page.context().browser()!.newContext();
  try {
    await page.goto(`${URL}/issuers`, { waitUntil: "networkidle" });
    await page.getByLabel("Name of your test fund").fill("ROBOT");
    await page.getByRole("button", { name: "Open a pool for ROBOT" }).click();
    await page.waitForURL(/\/fund\/C\w+$/, { timeout: 240_000 });
    const pool = page.url().split("/").at(-1)!;
    const fund = await readOwn(pool);
    if (!fund?.approved || nameOf(fund.code) !== "ROBOT") throw new Error("the new fund is not on Stub's list");
    const holder = await other.newPage();
    await holder.goto(page.url(), { waitUntil: "networkidle" });
    await stepOf(holder, /^Sell now for 7\.00 USDC$/, "You sold 10 shares for 7.00 USDC");
    await holder.waitForSelector("[data-phase=sold]", { timeout: 60_000 });
    const id = Number(await holder.locator("[data-sale]").getAttribute("data-sale"));
    const s = (await readSale(deployment.stub, id))!;
    if (s.claim !== pool || s.fund !== fund.fund || s.seller === fund.admin) throw new Error(`the new pool did not buy sale ${id}`);
    if ((await balance(BLEND_USDC, s.seller)) !== 7n * UNIT) throw new Error(`the seller of sale ${id} was not paid at once`);
    await stepOf(page, new RegExp(`^Pay 80% for sale ${id}$`), "The pool has its money back, and lent it out again", 60_000);
    await stepOf(holder, /^Collect 0\.49 USDC$/, "Your stub reached your wallet", 60_000);
    await settled(id, BLEND_USDC);
    const end = (await readSale(deployment.stub, id))!;
    if (end.paidIn !== 8n * UNIT) throw new Error(`the new fund paid ${end.paidIn} for sale ${id}`);
    if ((await balance(BLEND_USDC, s.seller)) !== 7n * UNIT + end.toSeller) throw new Error(`the stub of sale ${id} is not in the seller's wallet`);
    return id;
  } finally {
    await other.close();
  }
}
/** Press a button on a sale's page and wait until the step is in its list of transactions. */
async function stepOf(page: Page, name: RegExp, done: string, patience = 60_000, times = 1): Promise<void> {
  await page.getByRole("button", { name }).click({ timeout: patience });
  // The same step can be done more than once: wait until it is there this many times.
  const seen = `:nth-match([data-step="${done}"], ${times}), [role=alert].error p`;
  const end = await page.waitForSelector(seen, { state: "attached", timeout: 180_000 });
  if (await end.evaluate((e) => e.tagName === "P")) throw new Error(`waiting for "${done}", the page said: ${await end.innerText()}`);
}
async function bidOn(page: Page, link: string, amount: string): Promise<void> {
  await page.goto(link, { waitUntil: "networkidle" });
  await page.getByLabel(/^Your bid/).fill(amount);
  const shown = Number(amount).toFixed(2);
  await stepOf(page, new RegExp(`^Bid ${shown.replace(".", "\\.")} TUSD$`), `You bid ${shown} TUSD`);
}

async function visit(browser: Browser, way: Visit["way"], go: (page: Page) => Promise<number>): Promise<Visit> {
  const context = await browser.newContext();
  const page = await context.newPage();
  const from = performance.now();
  const v: Visit = { way, ok: false, seconds: 0, sale: 0, error: "", steps: [] };
  try {
    v.sale = await go(page);
    v.ok = true;
  } catch (e) {
    v.error = short(e);
  }
  // Also after a failure: the transactions that were made before it are real.
  try {
    const said = await page.locator("[data-seconds]").getAttribute("data-seconds", { timeout: 2000 }).catch(() => null);
    v.seconds = Number(said) || (performance.now() - from) / 1000; // a sale's own page does not time itself
    for (const s of await page.locator("[data-step]").all()) {
      const link = await s.locator("a").first().getAttribute("href", { timeout: 300 }).catch(() => "");
      v.steps.push({ what: (await s.getAttribute("data-step")) ?? "", ms: Number(await s.getAttribute("data-ms")), link: link ?? "" });
    }
  } catch {
    // The page never opened, which v.error says already.
  }
  await context.close();
  console.log(`${v.ok ? "ok    " : "FAILED"} ${way} ${v.ok ? `sale ${v.sale}, ${v.seconds.toFixed(1)}s, ${v.steps.length} steps` : v.error}`);
  return v;
}

/** One of our own commands. Its last line is the result. */
function command(what: string, ...args: string[]): Check {
  const r = spawnSync("npm", ["run", "-s", ...args], { encoding: "utf8", timeout: 300_000 });
  const said = `${r.stdout}${r.stderr}`.trim().split("\n").at(-1) ?? "";
  console.log(`${r.status === 0 ? "ok    " : "FAILED"} ${what}: ${said}`);
  return { what, ok: r.status === 0, said: said.slice(0, 300) };
}

async function main(): Promise<void> {
  const run: Run = { at: new Date().toISOString(), site: URL, visits: [], checks: [] };
  const browser = await chromium.launch({ channel: "chrome" });
  run.visits.push(await visit(browser, "sell", sell));
  run.visits.push(await visit(browser, "buy", (p) => buy(p, false)));
  run.visits.push(await visit(browser, "buy with USDC from Arc", (p) => buy(p, true)));
  run.visits.push(await visit(browser, "sell to another visitor", trade));
  if (QUARTERLY) run.visits.push(await visit(browser, "sell in a quarterly fund", waitOut));
  if (STEADY.pool) run.visits.push(await visit(browser, "sell to the pool in one press", (p) => sellTo(p, STEADY, 100)));
  if (HAS_STUCK) {
    run.visits.push(await visit(browser, "sell at a discount, the fund pays 100%", (p) => sellTo(p, STUCK, 100)));
    run.visits.push(await visit(browser, "sell at a discount, the fund pays 80%", (p) => sellTo(p, STUCK, 80)));
    run.visits.push(await visit(browser, "sell at a discount, the fund pays 60%", (p) => sellTo(p, STUCK, 60)));
  }
  if (LOWER.pool) run.visits.push(await visit(browser, "sell to the pool that pays 60%", (p) => sellTo(p, LOWER, 80)));
  if (HAS_POOL) run.visits.push(await visit(browser, "lend to the pool", (p) => lend(p, OFFERS[0]!)));
  if (LOWER.pool) run.visits.push(await visit(browser, "lend to the pool that pays 60%", (p) => lend(p, LOWER)));
  if (HAS_STUCK) run.visits.push(await visit(browser, "open a pool for a new fund, and sell to it", ownFund));
  await browser.close();
  run.checks.push(command("the live contracts match the source", "check:live"));
  // Last, so that the sales just made are kept too.
  run.checks.push(command("no record is about to be archived", "keep"));
  if (FILE) writeFileSync(FILE, `${JSON.stringify(run, null, 1)}\n`);
  const bad = [...run.visits, ...run.checks].filter((x) => !x.ok).length;
  console.log(bad ? `FAILED: ${bad}` : "PASS: a new visitor can sell, buy, buy from Arc, trade with another visitor, wait out a quarterly fund, sell in one press, lend, and open a pool for a new fund");
  process.exit(bad ? 1 : 0);
}

main().catch((e: unknown) => {
  console.error("FAILED:", short(e));
  process.exit(1);
});
