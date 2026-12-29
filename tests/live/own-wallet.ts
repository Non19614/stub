// A bid paid by a visitor's own wallet on Arc. The wallet here is a small stand-in for
// MetaMask that signs with a key of ours, so that a script can press "yes" and "no".
// The USDC, the bridge and the sale are real, on the test networks.
//
// Run: npm run build && npm start, then:
//      ARC_KEY_FILE=<file with a test key that has USDC on Arc> npx tsx tests/live/own-wallet.ts [url]

import { readFileSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import { createPublicClient, createWalletClient, http, type Hash, type Hex } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { arcTestnet } from "viem/chains";
import deployment from "../../deployment.json";
import { ARC_ABI } from "../../lib/arc-burn";
import { readSale } from "../../lib/calls";
import { ARC_MESSENGER, ARC_USDC } from "../../lib/cctp";
import { ARC_BID, FROM_ARC, USDC } from "../../lib/money";
import { balance } from "../../lib/stellar";

const URL = process.argv[2] ?? "http://localhost:3000";
const rich = privateKeyToAccount(readFileSync(process.env.ARC_KEY_FILE!, "utf8").trim() as Hex);
const poor = privateKeyToAccount(generatePrivateKey());
const reader = createPublicClient({ chain: arcTestnet, transport: http() });
const usdc = () => reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "balanceOf", args: [rich.address] });

let failed = 0;
const check = (what: string, ok: boolean): void => {
  if (!ok) failed++;
  console.log(`  ${ok ? "ok    " : "FAILED"} ${what}`);
};

type Call = { method: string; params?: unknown[] };
/** What the stand-in does next, and what it was asked. */
const w = { who: rich, chain: "0x1", knows: false, no: "", bad: "", asked: [] as string[], sent: [] as { to: string; hash: Hash }[] };
async function wallet({ method, params = [] }: Call): Promise<{ ok?: unknown; code?: number; message?: string }> {
  w.asked.push(method);
  const no = { code: 4001, message: "User rejected the request." };
  if (w.no === method) return no;
  if (w.bad && method === "eth_sendTransaction") return { code: -32603, message: w.bad };
  switch (method) {
    case "eth_requestAccounts":
    case "eth_accounts":
      return { ok: [w.who.address] };
    case "eth_chainId":
      return { ok: w.chain };
    case "wallet_addEthereumChain":
      w.knows = true;
      return { ok: null };
    case "wallet_switchEthereumChain":
      if (!w.knows) return { code: 4902, message: "Unrecognized chain ID." };
      w.chain = (params[0] as { chainId: string }).chainId;
      return { ok: null };
    case "eth_sendTransaction": {
      const t = params[0] as { to: Hex; data: Hex };
      if (w.no === t.to.toLowerCase()) return no;
      if (Number(w.chain) !== arcTestnet.id) return { code: -32603, message: "The wallet is on another network." };
      const from = createWalletClient({ account: w.who, chain: arcTestnet, transport: http() });
      const hash = await from.sendTransaction({ to: t.to, data: t.data });
      w.sent.push({ to: t.to.toLowerCase(), hash });
      return { ok: hash };
    }
    default:
      return { code: 4200, message: `The stand-in does not do ${method}` };
  }
}
// Another wallet sits in window.ethereum, and ours announces itself the way MetaMask does.
const OURS = `{
  window.ethereum = { on() {}, removeListener() {}, request: async () => { throw new Error("The wrong wallet was asked."); } };
  const provider = { on() {}, removeListener() {}, request: async (a) => {
    const r = await window.__wallet(a);
    if (r.code) throw Object.assign(new Error(r.message), { code: r.code });
    return r.ok;
  } };
  const say = () => window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail: Object.freeze({ info: { uuid: "1", name: "MetaMask", icon: "", rdns: "io.metamask" }, provider }) }));
  window.addEventListener("eip6963:requestProvider", say);
  say();
}`;

const GO = "Connect wallet and bid 0.08 USDC";
const press = async (page: Page, name: string): Promise<void> => {
  await page.getByRole("radio", { name: "MetaMask" }).check();
  await page.getByRole("button", { name, exact: true }).click();
};
const says = async (page: Page): Promise<string> => {
  const e = page.locator("[role=alert].error p").first();
  await e.waitFor({ timeout: 120_000 });
  return e.innerText();
};
const bought = async (page: Page): Promise<number> => {
  await page.waitForSelector('[data-phase="bought"][data-busy="false"], [role=alert].error', { timeout: 150_000 });
  if (await page.locator("[role=alert].error").count()) throw new Error(await says(page));
  return Number(await page.locator("[data-sale]").getAttribute("data-sale"));
};

async function main(): Promise<void> {
  const browser = await chromium.launch({ channel: "chrome" });
  const errors: string[] = [];
  const open = async (withWallet: boolean): Promise<Page> => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    if (withWallet) {
      await ctx.exposeFunction("__wallet", wallet);
      await ctx.addInitScript(OURS);
    }
    const page = await ctx.newPage();
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${URL}/buy`, { waitUntil: "networkidle" });
    return page;
  };

  const none = await open(false);
  await press(none, GO);
  let t = await says(none);
  check(`no wallet in the browser: ${t}`, t.includes("no wallet in this browser"));
  await none.getByRole("button", { name: "Choose another way to pay" }).click();
  check("then another way to pay is one press away", await none.getByRole("radio", { name: "Test cash" }).isVisible());

  const page = await open(true);
  const again = async (): Promise<void> => {
    await page.reload({ waitUntil: "networkidle" });
    await press(page, GO);
  };
  w.no = "eth_requestAccounts";
  await press(page, GO);
  t = await says(page);
  check(`"no" to connecting: ${t}`, t.includes("You said no"));
  w.no = "wallet_addEthereumChain";
  await again();
  t = await says(page);
  check(`"no" to Arc's network: ${t}`, t.includes("You said no"));
  w.no = "";
  w.who = poor;
  await again();
  t = await says(page);
  check(`a wallet with no USDC: ${t}`, t.includes("faucet.circle.com"));
  check("the wallet did not know Arc, and now is on it", w.knows && Number(w.chain) === arcTestnet.id);
  check("so far nothing was sent", w.sent.length === 0);

  w.who = rich;
  w.no = ARC_MESSENGER.toLowerCase();
  const start = await usdc();
  await again();
  t = await says(page);
  check(`"no" to sending: ${t}`, t.includes("You said no"));
  const may = await reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "allowance", args: [rich.address, ARC_MESSENGER] });
  check(`the bridge may take ${may} of a millionth of a dollar, no more than the bid`, may === ARC_BID / 10n);

  // The wallet itself fails: the visitor must see why.
  w.no = "";
  w.bad = "Internal JSON-RPC error: the test made this fail.";
  await again();
  t = await says(page);
  check(`the wallet fails: ${t}`, t.includes("the test made this fail"));
  w.bad = "";
  // The wallet moves to another network after connecting.
  const asks = w.asked.length;
  await again();
  await page.waitForFunction(() => document.body.innerText.includes("Your wallet on Arc is connected"));
  w.chain = "0x1";
  const moved = () => w.asked.slice(asks).includes("wallet_switchEthereumChain");

  // Yes this time, then the page is closed as soon as the money has left.
  while (!w.sent.some((s) => s.to === ARC_MESSENGER.toLowerCase())) {
    if (await page.locator("[role=alert].error").count()) throw new Error(await says(page));
    await new Promise((r) => setTimeout(r, 200));
  }
  await page.waitForFunction(() => !!localStorage.getItem("stub_arc_tx"));
  await page.reload({ waitUntil: "networkidle" });
  check("a wallet that changed network was brought back to Arc first", moved());
  check("closed halfway: the page says the USDC is still yours", await page.getByText("Your USDC left Arc in an earlier visit.").isVisible());
  const asked = w.asked.length;
  await press(page, "Finish my bid");
  const one = await bought(page);
  check("finished without asking the wallet again", w.asked.length === asked);
  const s = (await readSale(deployment.stub, one))!;
  check(`sale ${one} was bought in the USDC fund`, s.cash === USDC && s.fund === FROM_ARC.fund && s.stage === "sold");
  const burns = () => w.sent.filter((x) => x.to === ARC_MESSENGER.toLowerCase());
  check("the money was sent once", burns().length === 1);
  check("and is no longer waiting", await page.evaluate(() => !localStorage.getItem("stub_arc_tx")));

  await page.getByRole("button", { name: "Fund pays 100%" }).click();
  await page.waitForSelector('[data-phase="paid"][data-busy="false"]', { timeout: 60_000 });
  const done = (await readSale(deployment.stub, one))!;
  check("the buyer holds what the contract paid", (await balance(USDC, s.claim)) === done.paidIn - done.toSeller);

  // Straight through, but the last step fails once. The money must not be asked for again.
  const fresh = await open(true);
  let broken = false;
  await fresh.route("**/api/demo", async (r) => {
    if (broken || (r.request().postDataJSON() as { step: string }).step !== "accept") return r.continue();
    broken = true;
    return r.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "The test made this fail." }) });
  });
  const began = Date.now();
  await press(fresh, GO);
  t = await says(fresh);
  check(`the last step fails: ${t}`, broken);
  const before = w.asked.length;
  await fresh.getByRole("button", { name: "Try again" }).click();
  await fresh.waitForSelector("[role=alert].error", { state: "detached" });
  const two = await bought(fresh);
  check("trying again does not ask the wallet for more", w.asked.length === before && burns().length === 2);
  check(`sale ${two}, straight through in ${((Date.now() - began) / 1000).toFixed(0)}s`, two !== one);
  const links = await fresh.locator(".fold a").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  check("the page links this wallet's own transaction on Arc", links.some((l) => l.endsWith(burns()[1]!.hash)));
  const spent = start - (await usdc());
  check(`the wallet paid two bids and small fees: ${Number(spent) / 1e6} USDC`, spent >= ARC_BID / 5n && spent < ARC_BID / 5n + 60_000n);
  console.log(`  on Arc: https://explorer.testnet.arc.io/tx/${burns()[1]!.hash}`);

  // A bid that is finished is not a bid that is paid: the next one must be paid for again.
  await fresh.reload({ waitUntil: "networkidle" });
  await fresh.getByRole("button", { name: "Make another bid" }).click(); // without waiting for the fund
  await press(fresh, GO);
  const three = await bought(fresh);
  check(`sale ${three} is a new one, paid for again`, three !== two && burns().length === 3);

  // A used-up test wallet is replaced, but not while the visitor's USDC is on its way to it.
  const key = () => fresh.evaluate(() => localStorage.getItem("stub_wallet"));
  const was = await key();
  await fresh.evaluate(() => localStorage.setItem("stub_arc_tx", "0x" + "1".repeat(64)));
  await fresh.route("**/api/demo", (r) =>
    r.fulfill({ status: 410, contentType: "application/json", body: JSON.stringify({ error: "used up" }) }),
  );
  await fresh.goto(`${URL}/sell`, { waitUntil: "networkidle" });
  await fresh.locator("button.main").first().click();
  t = await says(fresh);
  check(`the Sell page keeps that wallet: ${t}`, t.includes("on its way") && (await key()) === was);

  check(`no browser errors ${errors.slice(0, 2).join(" ").slice(0, 300)}`, errors.filter((e) => !/status of (503|410)/.test(e)).length === 0);
  await browser.close();
  console.log(failed ? `FAILED: ${failed}` : "PASS: a visitor's own wallet on Arc can pay, say no, and leave halfway");
  process.exit(failed ? 1 : 0);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
