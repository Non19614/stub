// Opens every page of the site on a laptop and on a phone, and looks for accessibility
// mistakes with axe (WCAG 2.1, levels A and AA), console errors and sideways scrolling.
// It cannot tell whether a page is pleasant to use with a screen reader; only a person can.
//
// Run: npm run a11y -- [url]        needs Chrome

import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const URL = process.argv[2] ?? "https://stub-puce.vercel.app";
const PAGES = ["", "now", "lend", "sell", "buy", "market", "issuers", "stuck", "real-case", "ten-funds", "check", "break", "sale/84"];
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const LOOK = `axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] })
  .then((r) => r.violations.map((v) => v.id + ": " + v.nodes[0].target))`;

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  let bad = 0;
  for (const width of [1280, 390]) {
    for (const path of PAGES) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      const wrong: string[] = [];
      page.on("console", (m) => m.type() === "error" && wrong.push(`console: ${m.text().slice(0, 200)}`));
      await page.goto(`${URL}/${path}`, { waitUntil: "load" });
      // Scroll through, so that everything that appears on the way is there.
      for (let y = 0; y < 9_000; y += 500) {
        await page.evaluate(`scrollTo(0, ${y})`);
        await page.waitForTimeout(60);
      }
      await page.waitForTimeout(2_500);
      await page.evaluate(axe);
      wrong.push(...(await page.evaluate<string[]>(LOOK)));
      if (Number(await page.evaluate("document.documentElement.scrollWidth")) > width) wrong.push("scrolls sideways");
      console.log(`${wrong.length ? "FAILED" : "ok    "} ${width}px /${path} ${wrong.join("; ")}`);
      bad += wrong.length;
      await page.close();
    }
  }
  await browser.close();
  console.log(bad ? `FAILED: ${bad}` : `PASS: ${PAGES.length} pages at 2 sizes, nothing found`);
  process.exit(bad ? 1 : 0);
}

main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message : e);
  process.exit(1);
});
