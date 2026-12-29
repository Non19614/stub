// Selling and buying with a passkey wallet, on testnet, in real Chrome with a simulated
// fingerprint reader. It does not replace a try on a real phone.
//
// Run: npm run build && npm start, then: npx tsx tests/live/passkey.ts [url]

import { chromium, type Page } from "playwright-core";
import deployment from "../../deployment.json";
import { readSale } from "../../lib/calls";
import { markOf, askText, type Ask, type Signed } from "../../lib/request";
import { Asset, Keypair, NETWORK, balance } from "../../lib/stellar";
import { Visitor } from "./client";

const URL = process.argv[2] ?? "http://localhost:3000";
const LONG = { timeout: 120_000 };
const XLM = Asset.native().contractId(NETWORK);
let failed = 0;
let asked = 0;
const check = (what: string, ok: boolean): void => {
  if (!ok) failed++;
  console.log(`  ${ok ? "ok    " : "FAILED"} ${what}`);
};
const at = async (page: Page, phase: string): Promise<void> => {
  // Press "Confirm" whenever the page asks for it, as a phone needs.
  const confirm = page.locator("[data-confirm]");
  await page.removeLocatorHandler(confirm);
  await page.addLocatorHandler(confirm, async () => {
    asked++;
    await confirm.click();
  });
  await page.waitForSelector(`[data-phase="${phase}"][data-busy="false"], [role=alert].error`, LONG);
  const error = page.locator("[role=alert].error p");
  if (await error.count()) throw new Error(`${phase}: ${await error.first().innerText()}`);
};
const kept = (page: Page, name: string) =>
  page.evaluate((n) => localStorage.getItem(`stub_passkey_${n}`) ?? "", name);

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await (await browser.newContext()).newPage();
  // The test tool counts as a press that never ends. A phone's press is soon over.
  await page.addInitScript(() => {
    let last = 0;
    addEventListener("click", () => (last = Date.now()), true);
    Object.defineProperty(navigator, "userActivation", {
      value: { get isActive() { return Date.now() - last < 1000; }, hasBeenActive: true },
    });
  });
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const sent: Record<string, unknown>[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/demo")) sent.push(r.postDataJSON() as Record<string, unknown>);
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  const finger = (isUserVerified: boolean) =>
    cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified });

  // --- sell ---
  await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  const sell = page.getByRole("button", { name: "Sell with your fingerprint or face" });
  await finger(false);
  await sell.click();
  const said = page.locator("[role=alert].error p");
  await said.waitFor(LONG);
  check(`a refused fingerprint says so: ${await said.innerText()}`, /did not confirm it. Nothing was lost/.test(await said.innerText()));
  await finger(true);
  const from = Date.now();
  await page.getByRole("button", { name: "Try again" }).click();
  await at(page, "offers");
  const id = Number(await kept(page, "sale"));
  const wallet = await kept(page, "address");
  check(`sale ${id} belongs to the passkey wallet ${wallet}`, (await readSale(deployment.stub, id))!.seller === wallet && wallet.startsWith("C"));
  await page.getByRole("button", { name: /^Accept/ }).click();
  await at(page, "stub");
  check("the wallet has the 80 test TUSD", (await balance(deployment.cash, wallet)) === 800_000_000n);
  await page.reload({ waitUntil: "networkidle" });
  await at(page, "stub");
  check("a reload finds the sale and the wallet again", true);

  // --- strangers, before the fund pays ---
  const stranger = new Visitor(URL);
  await stranger.start();
  const refuse = (what: string, r: { status: number; body: Record<string, string> }) =>
    check(`refused ${r.status}: ${what}: ${r.body.error ?? r.body.hash}`, r.status >= 400);
  refuse("a stranger opens the fund at 38%", await stranger.ask("open", id, 38));
  const own = stranger.ticket;
  stranger.ticket = await kept(page, "ticket");
  refuse("the same with the wallet's own ticket", await stranger.ask("open", id, 38));
  stranger.ticket = own;
  const post = async (key: Keypair, step: Ask["step"], signed: Signed, ticket: string, claim = signed) => {
    const ask: Ask = { step, pub: key.publicKey(), sale: 0, percent: 0, expires: Math.floor(Date.now() / 1000) + 60 };
    ask.call = markOf(claim);
    const sig = Buffer.from(key.sign(Buffer.from(askText(ask)))).toString("base64");
    const r = await fetch(`${URL}/api/demo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...ask, sig, ticket, signed }),
    });
    return { status: r.status, body: (await r.json()) as Record<string, string> };
  };
  const relayed = sent.filter((b) => b.step === "relay").map((b) => b.signed as Signed);
  check(`the page sent ${relayed.length} calls to be paid for`, relayed.length === 2);
  refuse("a stranger has us pay for the wallet's own call", await post(stranger.key, "relay", relayed[1]!, own));
  const session = Keypair.fromSecret(await kept(page, "wallet"));
  const ticket = await kept(page, "ticket");
  refuse("the wallet's accept, sent a second time", await post(session, "relay", relayed[1]!, ticket));
  refuse("a call swapped after it was signed", await post(session, "relay", relayed[0]!, ticket, relayed[1]));
  refuse("a wallet made of other things", await post(stranger.key, "passkey", relayed[0]!, ""));

  await page.getByRole("button", { name: /^Fund pays/ }).click();
  await at(page, "paid");
  await page.getByRole("button", { name: /^Collect/ }).click();
  await at(page, "done");
  check(`the wallet ends with ${await balance(deployment.cash, wallet)}`, (await balance(deployment.cash, wallet)) === 899_999_999n || (await balance(deployment.cash, wallet)) > 899_900_000n);
  console.log(`  selling took ${((Date.now() - from) / 1000).toFixed(0)}s, with a reload and the attacks in it`);

  // --- buy, with the same wallet ---
  await page.goto(`${URL}/buy`, { waitUntil: "networkidle" });
  const start = Date.now();
  await page.getByRole("button", { name: "Bid with your fingerprint or face" }).click();
  await at(page, "bought");
  const bought = Number(await kept(page, "bought_sale"));
  check(`purchase ${bought} belongs to the same wallet`, (await readSale(deployment.stub, bought))!.claim === wallet);
  await page.getByRole("button", { name: "Fund pays 70%" }).click();
  await at(page, "paid");
  check(`the page says: ${await page.locator("h1").innerText()}`, (await page.locator("h1").innerText()).startsWith("You lost 9.99") || (await page.locator("h1").innerText()).startsWith("You lost 10.00"));
  console.log(`  buying took ${((Date.now() - start) / 1000).toFixed(0)}s`);
  check(`the page asked for a fresh press ${asked} times`, asked >= 3);
  check("the wallet never held any XLM", (await balance(XLM, wallet).catch(() => 0n)) === 0n);

  // --- the instant wallet is still there, and separate ---
  await page.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Sell 100 test shares" }).click();
  await at(page, "offers");
  const other = await page.evaluate(() => Number(localStorage.getItem("stub_sale")));
  check(`the instant start still works, with its own wallet: sale ${other}`, (await readSale(deployment.stub, other))!.seller.startsWith("G"));

  const real = errors.filter((e) => !/status of 4\d\d/.test(e));
  check(`no browser errors ${real.slice(0, 2).join(" ").slice(0, 200)}`, real.length === 0);
  await browser.close();
  console.log(failed ? `FAILED: ${failed}` : "PASS: a passkey sells and buys, and only its owner can use it");
  process.exit(failed ? 1 : 0);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
