// Can a stranger drive somebody else's sale through our server? The victim uses
// the real page; the attacker sends requests straight to the server. Every
// attempt must be refused, and the victim must still be paid in full.
//
// Run: npm run build && npm start, then: npx tsx tests/live/attack.ts [url]

import { chromium } from "playwright-core";
import { M2 } from "../../lib/m2";
import { Keypair } from "../../lib/stellar";
import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
type Body = Record<string, unknown>;

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await (await browser.newContext()).newPage();
  const sent: Body[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/demo")) sent.push(r.postDataJSON() as Body);
  });
  const press = async (name: RegExp, next: string): Promise<void> => {
    await page.getByRole("button", { name }).click();
    await page.waitForSelector(`[data-phase="${next}"][data-busy="false"]`, { timeout: 90_000 });
  };
  await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  await press(/^Sell 100/, "offers");
  await press(/^Accept/, "stub");
  const [secret, sale] = await page.evaluate(() => [
    localStorage.getItem("stub_wallet"),
    Number(localStorage.getItem("stub_sale")),
  ]);
  const victim = Keypair.fromSecret(secret as string).publicKey();
  console.log(`victim's sale ${sale} is waiting for the fund`);

  let cookie = "";
  let broken = 0;
  const attempt = async (what: string, body: Body): Promise<void> => {
    const r = await fetch(`${URL}/api/demo`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify(body),
    });
    const set = r.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0]!;
    const text = (await r.text()).slice(0, 90);
    if (r.ok) broken++;
    console.log(`  ${r.ok ? "FAILED, allowed" : "refused"} ${r.status}  ${what}  ${text}`);
  };

  await attempt("ask for a session with the victim's address", { step: "prepare", pub: victim });
  const steal = { pub: victim, sale, percent: 38 };
  await attempt("open the victim's fund at 38%", { step: "open", ...steal });
  await attempt("cash the victim's sale out at 38%", { step: "cashout", ...steal });

  // Requests the victim really signed, changed or sent again.
  const real = sent.find((b) => b.step === "bid2");
  if (real?.sig) {
    await attempt("victim's signed bid turned into a payout", { ...real, step: "open", percent: 38 });
    await attempt("victim's signed bid, other sale", { ...real, sale: sale + 1 });
    const later = { ...real, expires: Number(real.expires) + 3600 };
    await attempt("victim's signed bid with a later expiry", later);
  }

  // A stranger who signs correctly, but for a sale that is not theirs.
  const stranger = new Visitor(URL);
  await stranger.start();
  const theirs = async (what: string, step: "open" | "cashout" | "prepare" | "approve", life = 60) => {
    const r = await stranger.ask(step, step === "prepare" ? 0 : sale, 38, life);
    if (r.status === 200) broken++;
    console.log(`  ${r.status === 200 ? "FAILED, allowed" : "refused"} ${r.status}  ${what}  ${r.body.error}`);
  };
  await theirs("stranger's own signature, victim's fund", "open");
  await theirs("stranger's own signature, victim's cash-out", "cashout");
  if (M2) {
    stranger.ticket = (await page.evaluate(() => localStorage.getItem("stub_ticket"))) ?? "";
    await theirs("the victim's ticket, to get approvals", "approve");
  }
  await theirs("a signed request that ran out", "prepare", -5);
  await theirs("a signed request that lasts an hour", "prepare", 3600);

  await press(/^Fund pays/, "paid");
  const title = (await page.locator('[aria-label="Your ticket"]').textContent()) ?? "";
  const paid = title.includes("9.99");
  console.log(`  victim's ticket now says: ${title}`);
  await browser.close();
  console.log(broken || !paid ? `FAILED: ${broken} attempts allowed` : "PASS: all refused, victim paid");
  process.exit(broken || !paid ? 1 : 0);
}

void main();
