// Walks every screen in a real browser on testnet, at 1440, 810 and 390 px. It
// saves screenshots and fails if a screen does the wrong thing. Everything runs
// at once, as twelve separate visitors:
//   - a full sale at 100%, then "What if it pays less?" (85, 70 or 38%)
//   - the four attacks, each of which must be refused for the right reason
//   - one sale's own page: stop interest, shut the fund, restart interest
//   - no such sale, and a step that fails and is tried again
//
// Run: npm run build && npm start, then: npx tsx tests/live/screens.ts <prefix> [url]

import { mkdirSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";

const PREFIX = process.argv[2] ?? "screen";
const URL = process.argv[3] ?? "http://localhost:3000";
const DIR = "docs/design/screens";
const LESS: Record<number, [number, string, string]> = {
  1440: [85, "2.49", "82.49"],
  810: [70, "0.00", "80.00"],
  390: [38, "0.00", "80.00"],
};
let failed = 0;
const say = (ok: boolean, text: string): void => {
  if (!ok) failed++;
  console.log(`${ok ? "ok    " : "FAILED"} ${text}`);
};

async function open(browser: Browser, width: number, path: string) {
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    isMobile: width === 390,
    hasTouch: width === 390,
  });
  // tsx wraps named functions in a helper that does not exist in the browser.
  await context.addInitScript("globalThis.__name = (f) => f");
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(URL + path, { waitUntil: "networkidle" });
  const shot = async (name: string): Promise<void> => {
    await page.waitForTimeout(600); // let the ticket finish tearing
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${DIR}/${PREFIX}-${width}-${name}.png`, fullPage: true });
    const wrong = await page.evaluate(() => {
      const shown = (e: Element) => (e as HTMLElement).offsetParent !== null;
      const small = [...document.querySelectorAll("button, nav a, summary")]
        .filter((e) => shown(e) && (e as HTMLElement).offsetHeight < 44)
        .map((e) => `low: ${e.textContent}`);
      const cut = [...document.querySelectorAll("main *")]
        .filter((e) => shown(e) && !e.classList.contains("hidden") && e.scrollWidth > e.clientWidth + 1)
        .filter((e) => getComputedStyle(e).display !== "inline")
        // The torn stub sticks out of its row on purpose; it must stay on the screen.
        .filter((e) => {
          const stub = e.matches('.ticket[data-torn="true"]') && e.querySelector(".stub");
          return !stub || stub.getBoundingClientRect().right > innerWidth;
        })
        .map((e) => `too wide: ${e.className || e.tagName}`);
      const side = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const nameless = [...document.querySelectorAll("button, a")]
        .filter((e) => !e.textContent?.trim())
        .map(() => "no name");
      return [...small, ...cut, ...nameless, ...(side > 0 ? [`sideways ${side}px`] : [])];
    });
    if (wrong.length) say(false, `${width} ${name}: ${[...new Set(wrong)].join(", ")}`);
  };
  const close = async (what: string): Promise<void> => {
    say(errors.length === 0, `${width} ${what}: console ${errors.join(" | ") || "clean"}`);
    await context.close();
  };
  return { page, shot, close };
}

const press = (page: Page, name: RegExp): Promise<void> =>
  page.getByRole("button", { name }).click({ timeout: 20_000 });
async function phase(page: Page, next: string): Promise<void> {
  const ready = `[data-phase="${next}"][data-busy="false"]`;
  await page.waitForSelector(`${ready}, .error button`, { timeout: 90_000 });
  if (!(await page.locator(ready).count())) throw new Error(`no "${next}" screen`);
}
const amounts = (page: Page): Promise<string[]> =>
  page.locator(".ticket .amount .num").allTextContents();

async function sale(browser: Browser, width: number): Promise<void> {
  const { page, shot, close } = await open(browser, width, "/");
  await shot("1-start");
  if (width === 1440) {
    // Keyboard only: reach the button with Tab, see where you are, press Enter.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      if (await page.evaluate(() => document.activeElement?.matches("button.main"))) break;
    }
    const outline = await page.evaluate(
      () => getComputedStyle(document.activeElement as Element).outlineStyle,
    );
    say(outline === "solid", `${width} Tab reaches Sell, with a visible outline`);
    await page.keyboard.press("Enter");
  } else await press(page, /^Sell 100/);
  await page.waitForSelector('[data-state="done"] ~ [data-state="done"]', { timeout: 60_000 });
  await shot("2-steps-finishing");
  const seen = await page.evaluate(() => {
    const box = document.querySelector(".progress")!.getBoundingClientRect();
    return box.top >= 0 && box.bottom <= innerHeight;
  });
  say(seen, `${width} all steps are on the first screen while waiting`);
  await phase(page, "offers");
  await shot("3-offers");
  await press(page, /^Accept/);
  await phase(page, "stub");
  await shot("4-stub-kept");
  await press(page, /^Fund pays 100/);
  await phase(page, "paid");
  say((await amounts(page)).join() === "80.00,+9.99", `${width} fund pays 100%: ${await amounts(page)}`);
  await shot("5-stub-paid");
  await press(page, /^Collect/);
  await phase(page, "done");
  say((await page.locator("h1").innerText()).includes("89.99"), `${width} ended with 89.99`);
  await shot("6-collected");
  const offered = await page.locator(".less button").allTextContents();
  say(offered.length === 3 && !offered.join().includes("100"), `${width} offers ${offered}`);

  const [percent, stub, total] = LESS[width]!;
  await press(page, new RegExp(`^Fund pays ${percent}`));
  await phase(page, "offers");
  await press(page, /^Accept/);
  await phase(page, "stub");
  await press(page, new RegExp(`^Fund pays ${percent}`));
  await phase(page, "paid");
  const got = (await amounts(page))[1]!.replace("+", "");
  say(got === stub, `${width} fund pays ${percent}%: stub ${got}, expected ${stub}`);
  await shot(`7-fund-paid-${percent}`);
  if (stub !== "0.00") {
    await press(page, /^Collect/);
    await phase(page, "done");
    say((await page.locator("h1").innerText()).includes(total), `${width} ended with ${total}`);
  } else {
    const none = await page.getByRole("button", { name: /^Collect/ }).count();
    say(none === 0, `${width} nothing to collect, keeps ${total}`);
  }
  await close("sale");
}

async function attacks(browser: Browser, width: number): Promise<void> {
  const { page, shot, close } = await open(browser, width, "/break");
  await shot("8-break");
  for (const key of ["fake", "grab", "early", "soon"]) {
    const row = page.locator(`[data-attack="${key}"]`);
    await row.locator("button").first().click();
    await row.locator(".error").waitFor({ timeout: 90_000 });
    const text = await row.locator(".error").innerText();
    const link = await row.locator(".error a").getAttribute("href", { timeout: 500 }).catch(() => "");
    say(text.startsWith("Attack stopped."), `${width} ${key}: ${text.split("\n")[0]} ${link}`);
  }
  await shot("9-break-refused");
  await close("break");
}

async function salePage(browser: Browser, width: number): Promise<void> {
  const { page, shot, close } = await open(browser, width, "/");
  await press(page, /^Sell 100/);
  await phase(page, "offers");
  await press(page, /^Accept/);
  await phase(page, "stub");
  await page.getByRole("link", { name: /^See sale/ }).click();
  await page.getByRole("button", { name: "Open the test fund" }).click({ timeout: 30_000 });
  await page.waitForSelector('[data-running="true"][data-busy="false"]', { timeout: 60_000 });
  await shot("10-sale-fund-open");
  await press(page, /^Stop interest/);
  await page.getByText("stopped", { exact: false }).first().waitFor({ timeout: 60_000 });
  await page.waitForSelector('[data-running="false"][data-busy="false"]', { timeout: 60_000 });
  await press(page, /^Shut the test fund/);
  await page.waitForSelector('[data-losing="true"][data-busy="false"]', { timeout: 60_000 });
  await shot("11-sale-interest-stopped");
  await press(page, /^Restart interest/);
  await page.waitForSelector('[data-losing="false"][data-busy="false"]', { timeout: 60_000 });
  const text = await page.locator(".facts-list").innerText();
  say(text.includes("running") && text.includes("shut"), `${width} interest restarted by button`);
  await shot("12-sale-interest-restarted");
  await close("sale page");
}

async function problems(browser: Browser, width: number): Promise<void> {
  const { page, shot } = await open(browser, width, "/sale/4000000");
  await page.getByText("There is no such sale.").waitFor({ timeout: 20_000 });
  await shot("13-no-such-sale");
  await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  // Our server cannot be reached: the page must say so and offer one way on.
  await page.route("**/api/demo", (r) => r.abort());
  await press(page, /^Sell 100/);
  await page.locator(".error button").waitFor({ timeout: 30_000 });
  await shot("14-step-failed");
  const why = await page.locator(".error p").innerText();
  const busy = await page.locator('[data-state="doing"]').count();
  say(!/fetch/i.test(why) && busy === 0, `${width} failed step says: ${why}`);
  await page.unroute("**/api/demo");
  await press(page, /^Try again/);
  await phase(page, "offers");
  say(true, `${width} Try again finished the sale's first step`);
  await page.context().close();
}

async function main(): Promise<void> {
  mkdirSync(DIR, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  // One width at a time: twelve pages at once can slow the computer enough to
  // fail a check that has nothing wrong with it.
  for (const w of [1440, 810, 390]) {
    await Promise.all(
      [sale, attacks, salePage, problems].map((walk) =>
        walk(browser, w).catch((e: unknown) => {
          say(false, `${w} ${walk.name}: ${e instanceof Error ? e.message.slice(0, 200) : e}`);
        }),
      ),
    );
  }
  await browser.close();
  console.log(failed ? `FAILED: ${failed} problems` : "PASS: every screen, attack and payout");
  process.exit(failed ? 1 : 0);
}

void main();
