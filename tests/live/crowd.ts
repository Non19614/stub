// Several new visitors press "Sell" at the same moment. Each must get their own
// sale with both bids. Prints what each visitor saw.
//
// Run: npm run build && npm start, then: npx tsx tests/live/crowd.ts [visitors] [url]

import { chromium } from "playwright-core";

const VISITORS = Number(process.argv[2] ?? 6);
const URL = process.argv[3] ?? "http://localhost:3000";

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const pages = await Promise.all(
    Array.from({ length: VISITORS }, async () => {
      const page = await (await browser.newContext()).newPage();
      await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
      return page;
    }),
  );
  const results = await Promise.all(
    pages.map(async (page, i) => {
      const from = Date.now();
      await page.getByRole("button", { name: /^Sell 100/ }).click();
      const ready = '[data-phase="offers"][data-busy="false"]';
      await page.waitForSelector(`${ready}, .error`, { timeout: 75_000 }).catch(() => {});
      const problem = await page.locator('.error p').allTextContents();
      const ok = problem.length === 0 && (await page.locator(ready).count()) === 1;
      const sale = await page.evaluate(() => localStorage.getItem("stub_sale"));
      const secs = ((Date.now() - from) / 1000).toFixed(1);
      console.log(`visitor ${i + 1}: ${ok ? "ok" : "FAILED"} ${secs}s sale ${sale} ${problem}`);
      return ok ? sale : null;
    }),
  );
  await browser.close();
  const own = new Set(results.filter(Boolean)).size;
  console.log(own === VISITORS ? `PASS: ${own} separate sales` : `FAILED: ${own} of ${VISITORS}`);
  process.exit(own === VISITORS ? 0 : 1);
}

void main();
