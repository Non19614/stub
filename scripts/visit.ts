// A robot that uses the live site as a new visitor: sells, buys, and buys with USDC
// from Arc, by pressing the buttons in a real browser. Then it asks the contract, not
// the page, whether it happened. A failed visit is written down and never tried again.
//
// Run: npm run visit -- [url] [file for the result]

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import deployment from "../deployment.json";
import { readSale } from "../lib/calls";
import { FROM_ARC, USDC } from "../lib/money";
import { balance } from "../lib/stellar";
import type { Check, Run, Visit } from "./record";

const URL = process.argv[2] ?? "https://stub-puce.vercel.app";
const FILE = process.argv[3] ?? "";
const short = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split("\n")[0]!.slice(0, 300);

/** Press a button and wait for the page to reach `next`, or to say what went wrong. */
async function press(page: Page, name: RegExp, next: string): Promise<void> {
  const button = page.getByRole("button", { name });
  const said = await button.innerText({ timeout: 30_000 });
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
  await page.goto(URL, { waitUntil: "networkidle" });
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

async function visit(browser: Browser, way: Visit["way"], go: (page: Page) => Promise<number>): Promise<Visit> {
  const context = await browser.newContext();
  const page = await context.newPage();
  const v: Visit = { way, ok: false, seconds: 0, sale: 0, error: "", steps: [] };
  try {
    v.sale = await go(page);
    v.ok = true;
  } catch (e) {
    v.error = short(e);
  }
  // Also after a failure: the transactions that were made before it are real.
  try {
    v.seconds = Number(await page.locator("[data-seconds]").getAttribute("data-seconds", { timeout: 2000 })) || 0;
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
  await browser.close();
  run.checks.push(command("the live contracts match the source", "check:live"));
  // Last, so that the sales just made are kept too.
  run.checks.push(command("no record is about to be archived", "keep"));
  if (FILE) writeFileSync(FILE, `${JSON.stringify(run, null, 1)}\n`);
  const bad = [...run.visits, ...run.checks].filter((x) => !x.ok).length;
  console.log(bad ? `FAILED: ${bad}` : "PASS: a new visitor can sell, buy, and buy from Arc");
  process.exit(bad ? 1 : 0);
}

main().catch((e: unknown) => {
  console.error("FAILED:", short(e));
  process.exit(1);
});
