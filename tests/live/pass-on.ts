// Two visitors in two separate browsers: the first sells, then passes the stub
// on to the second, who must see what is owed before they can take it. Then the
// issuer freezes the sale and the page must say so. Needs .env, for the issuer.
//
// Run: npm run build && npm start, then: npx tsx tests/live/pass-on.ts [url] [folder]

import { existsSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import deployment from "../../deployment.json";
import { allowCall, readCredit, readSale } from "../../lib/calls";
import { issuerKey } from "../../lib/keys";
import { balance, sendCall } from "../../lib/stellar";

const URL = process.argv[2] ?? "http://localhost:3000";
const DIR = process.argv[3] ?? "";
if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");

function check(what: string, ok: boolean): void {
  console.log(`  ${ok ? "ok" : "FAILED"}: ${what}`);
  if (!ok) process.exit(1);
}
const shot = async (page: Page, name: string): Promise<void> => {
  const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(`${name}: nothing sticks out sideways`, side <= 0);
  if (DIR) await page.screenshot({ path: `${DIR}/${name}.png`, fullPage: true });
};
async function visitor(browser: Browser, width: number): Promise<Page> {
  const page = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
  page.on("pageerror", (e) => check(`page error: ${e.message}`, false));
  return page;
}
const button = (p: Page, name: RegExp | string) => p.getByRole("button", { name });
const LONG = { timeout: 60_000 };

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const [one, two] = [await visitor(browser, 1440), await visitor(browser, 390)];
  await one.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  await button(one, /^Sell 100/).click();
  await button(one, /^Accept 80/).click(LONG);
  await one.waitForSelector('[data-phase="stub"][data-busy="false"]', LONG);
  const id = Number(await one.evaluate(() => localStorage.getItem("stub_sale")));
  const page = `${URL}/sale/${id}`;

  await two.goto(page, { waitUntil: "networkidle" });
  await button(two, "Make my test wallet").click();
  const to = (await two.locator("[data-address]").textContent(LONG))!.trim();
  await shot(two, "pass-1-receiver-address");
  await one.goto(page, { waitUntil: "networkidle" });
  const own = one.locator('[data-own="stub"]');
  await own.locator("input").fill("GABC");
  check("a bad address cannot be offered to", await button(one, "Offer it").isDisabled());
  await own.locator("input").fill(to);
  await shot(one, "pass-2-owner-offers");
  await button(one, "Offer it").click();
  await button(one, "Take the offer back").waitFor(LONG);

  const offer = two.locator('[data-offer="stub"]');
  await offer.waitFor(LONG);
  const owed = offer.locator("[data-owed]");
  const seen = BigInt((await owed.getAttribute("data-owed"))!);
  check(`the receiver sees ${await owed.textContent()} owed, above the button`, seen >= 800_000_000n);
  await two.waitForFunction(
    (old) => document.querySelector("[data-owed]")?.getAttribute("data-owed") !== old,
    seen.toString(),
    LONG,
  );
  check("the amount is live: it changed while they looked", true);
  await shot(two, "pass-3-receiver-sees-offer");
  await button(two, "Take the stub").click();
  await two.locator('[data-own="stub"]').waitFor(LONG);
  check("the contract names the receiver as owner", (await readSale(deployment.stub, id))!.stub === to);
  await one.reload({ waitUntil: "networkidle" });
  check("the old owner has nothing to pass on", (await one.locator("[data-own]").count()) === 0);

  const at = (await readSale(deployment.stub, id))!.holder;
  await sendCall(issuerKey(), allowCall(deployment.shares, at, false));
  await two.getByText("has frozen this sale").waitFor(LONG);
  check("the page says the shares are frozen", true);
  await shot(two, "pass-4-frozen");
  await sendCall(issuerKey(), allowCall(deployment.shares, at, true));

  // The fund pays: the money above the buyer's part goes to the new owner.
  await button(one, "Open the test fund").click();
  await button(one, "Let the test buyer cash out").click(LONG);
  const collect = button(two, /^Collect 9\.9/);
  await collect.waitFor(LONG);
  await shot(two, "pass-5-new-owner-is-paid");
  await collect.click();
  await two.getByText("The money reached your wallet").first().waitFor({ ...LONG, state: "attached" });
  const got = await balance(deployment.cash, to);
  const old = await readCredit(deployment.stub, deployment.cash, (await readSale(deployment.stub, id))!.seller);
  check(`the new owner got ${Number(got) / 1e7} TUSD, the old one nothing more`, got > 99_000_000n && old === 0n);
  await browser.close();
  console.log(`PASS: sale ${id}, stub passed on`);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
