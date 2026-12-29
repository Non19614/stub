// Times one complete sale in a real browser, on testnet, as a new visitor each
// run: from the first press ("Sell") until Collect is confirmed on the ledger.
//
// The page is pressed the moment each button is ready, so this is the machine's
// time. It has no reading time in it. The wallet has no head start either: the
// first press comes straight after the page opens.
//
// Run: npm run build && npm start, then: npm run test:time -- [runs] [url]

import { chromium, type Page } from "playwright-core";

const RUNS = Number(process.argv[2] ?? 5);
const URL = process.argv[3] ?? "http://localhost:3000";
const TARGET = 60;

async function press(page: Page, name: RegExp, next: string): Promise<number> {
  const from = Date.now();
  await page.getByRole("button", { name }).click({ timeout: 30_000 });
  const done = page.waitForSelector(`[data-phase="${next}"][data-busy="false"]`, {
    timeout: 90_000,
  });
  const broke = page.waitForSelector('.error p', { timeout: 90_000 });
  const first = await Promise.race([
    done.then(() => ""),
    broke.then(async (e) => (await e.textContent()) ?? "error"),
  ]);
  done.catch(() => {});
  broke.catch(() => {});
  if (first) throw new Error(`after "${name.source}": ${first}`);
  return (Date.now() - from) / 1000;
}

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  let slow = 0;
  let broken = 0;
  for (let run = 1; run <= RUNS; run++) {
    const context = await browser.newContext();
    const page = await context.newPage();
    try {
      await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
      const parts = [
        await press(page, /^Sell 100/, "offers"),
        await press(page, /^Accept/, "stub"),
        await press(page, /^Fund pays/, "paid"),
        await press(page, /^Collect/, "done"),
      ];
      const total = Number(await page.getAttribute("[data-seconds]", "data-seconds"));
      if (total > TARGET) slow++;
      const [sell, accept, pays, collect] = parts.map((n) => n.toFixed(1));
      console.log(
        `run ${run}: ${total.toFixed(1)}s ${total > TARGET ? "FAILED" : "ok"}` +
          `  (sell ${sell}, accept ${accept}, fund pays ${pays}, collect ${collect})`,
      );
      for (const s of await page.locator("[data-step]").all()) {
        const ms = Number(await s.getAttribute("data-ms"));
        const link = await s.locator("a").getAttribute("href", { timeout: 500 }).catch(() => "");
        const what = (await s.getAttribute("data-step")) ?? "";
        console.log(`    ${(ms / 1000).toFixed(1).padStart(5)}s  ${what}  ${link}`);
      }
    } catch (e) {
      broken++;
      console.log(`run ${run}: FAILED, did not finish: ${e instanceof Error ? e.message : e}`);
    }
    await context.close();
  }
  await browser.close();
  const bad = slow + broken;
  console.log(
    bad
      ? `FAILED: ${slow} of ${RUNS} runs took over ${TARGET}s and ${broken} did not finish`
      : `PASS: all ${RUNS} runs finished within ${TARGET}s`,
  );
  process.exit(bad ? 1 : 0);
}

void main();
