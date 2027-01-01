// The whole of Stub in one command, on Stellar testnet, with real transactions:
//
//   npm run demo
//
// Two people are stuck in the same fund and sell to the lenders' pool. For one the fund pays 60%
// in the end, for the other 100%. A thief tries to take what is not his. Every line is checked
// on the ledger, not taken from our server's word. Meanwhile the site is built, and then it starts.
//
// No key, no wallet, no Rust. It uses the live contracts, and the live site for the test issuer's
// steps. If that site does not answer, the demo goes on by itself with an issuer on this computer
// and contracts of its own, as `npm run demo:own` makes them. Try that with a site that is not there:
//
//   npm run demo -- http://localhost:9

import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import deployment from "../deployment.json";
import { TestHolder } from "../kit/example/test-holder";
import { offerCall, readOffer, readSale, withdrawCall, type SaleView } from "../lib/calls";
import { UNIT, money } from "../lib/demo";
import type { Deployment } from "../lib/deploy";
import { ALL, CAREFUL, made, percent, sumOf } from "../lib/funds";
import { saveContracts, saveTx, type Story } from "../lib/evidence";
import { linuxHashes } from "../lib/linux-build";
import { issuerKey } from "../lib/keys";
import { BLEND_USDC, LOWER, ONE_PRESS, STUCK, cashNow, collectCall, sellNowCall } from "../lib/pool";
import { balance, forceTx, friendbot, i128, sendCall, server, simulate, txLink, view } from "../lib/stellar";

const SITE = process.argv.find((a) => a.startsWith("http")) ?? "https://stub-puce.vercel.app";
/** A copy of your own may lack some of these, so it is not read as the live one. */
const live: Deployment = deployment;
const LIVE_ISSUER = "GDADQT35PPPDM2IOIKZJ2IGWPD5TNNRJXHLJRUZXUIOURJMDDHMPUZF3";
const ONLY = process.argv.includes("--no-site");
/** Set when this demo runs itself again, with an issuer on this computer. */
const OWN = process.argv.includes("--own");
const PORT = process.env.PORT ?? "3000";
const fileAfter = (flag: string): string | undefined => process.argv[process.argv.indexOf(flag) + 1 || Infinity];
/** A file to keep the run in, whole, for `npm run judge`. */
const RECORD = fileAfter("--record");
/** A file that says how the run went, also when it failed, for the job in .github/workflows/demo.yml. */
const RESULT = fileAfter("--result");
const began = Date.now();
const clock = (): string => `${String(Math.round((Date.now() - began) / 1000)).padStart(3)}s`;
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

let passed = 0;
const seen: { what: string; hash: string }[] = [];
function result(ok: boolean, error = ""): void {
  if (!RESULT) return;
  const took = Math.round((Date.now() - began) / 1000);
  writeFileSync(RESULT, JSON.stringify({ at: new Date(began).toISOString(), ok, seconds: took, checks: seen, error }));
}
/** One line that was checked. Throws if it is not so. */
function check(ok: boolean, what: string, hash = ""): void {
  if (!ok) throw new Error(what);
  passed++;
  seen.push({ what, hash });
  console.log(`${clock()}  ok  ${what}${hash ? `\n            ${txLink(hash)}` : ""}`);
}
const say = (what: string): void => console.log(`${clock()}      ${what}`);

/** The site did not do the test issuer's part. */
class NoIssuer extends Error {}

/** Somebody with a new wallet, whose steps are checked on the ledger. */
class Holder extends TestHolder {
  constructor() {
    super(SITE);
  }
  /** One slow answer is no reason to stop. */
  override async ask(...step: Parameters<TestHolder["ask"]>): ReturnType<TestHolder["ask"]> {
    for (let i = 0; ; i++) {
      try {
        return await super.ask(...step);
      } catch (e) {
        if (i === 2) throw new NoIssuer(e instanceof Error ? e.message : String(e));
        await wait(1_500);
      }
    }
  }
  /** Lock the shares, be bought and be paid, in one transaction. */
  async sell(): Promise<{ id: number; hash: string }> {
    for (let i = 0; ; i++) {
      try {
        const close = Math.floor(Date.now() / 1000) + 3_600;
        const r = await sendCall(this.key, sellNowCall(STUCK.pool, this.address, ONE_PRESS, cashNow(STUCK), close), true);
        return { id: Number((r.value as unknown[])[0]), hash: r.hash };
      } catch (e) {
        if (i === 5) throw e; // somebody else sold in the same second: nothing moved, so try again
        await wait(1_000 + Math.random() * 4_000);
      }
    }
  }
  /** The fund pays this much of what it said, the pool collects, and the seller takes the stub. */
  async end(id: number, pays: number): Promise<{ sale: SaleView; paid: string; stub: string }> {
    await this.ask("open", id, pays);
    const paid = (await sendCall(this.key, collectCall(STUCK.pool, id), true)).hash;
    const sale = (await readSale(live.stub, id))!;
    const stub = sale.toSeller > 0n ? (await sendCall(this.key, withdrawCall(live.stub, BLEND_USDC, this.address), true)).hash : "";
    return { sale, paid, stub };
  }
  cash = (): Promise<bigint> => balance(BLEND_USDC, this.address);
}

/** Build the site while the story runs, quietly, and keep what it said in case it fails. */
function build(borrow = true): Promise<string> {
  return new Promise((done, fail) => {
    const p = spawn("npm", ["run", "-s", "build"], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, STUB_BORROW: borrow ? "1" : "" } });
    let said = "";
    p.stdout.on("data", (d: Buffer) => (said += d.toString()));
    p.stderr.on("data", (d: Buffer) => (said += d.toString()));
    p.on("close", (code) => (code === 0 ? done(said) : fail(new Error(`the site did not build:\n${said.slice(-2_000)}`))));
  });
}

const run = (...args: string[]): Promise<void> =>
  new Promise((done, fail) => {
    spawn("npm", ["run", "-s", ...args], { stdio: "inherit" }).on("close", (code) => (code === 0 ? done() : fail(new Error(`npm run ${args[0]} failed`))));
  });

/** The same story without the live site: a throwaway issuer, its own contracts, and the site here. */
async function onThisComputer(why: string): Promise<void> {
  console.log(`\n${SITE} did not do the test issuer's steps (${why}). Going on with an issuer on this computer, in about five minutes.\n`);
  const mine = ".own-deployment.json"; // kept, so that the next time takes one minute
  const before = readFileSync("deployment.json", "utf8");
  const putBack = (): void => writeFileSync("deployment.json", before);
  let site: ChildProcess | undefined;
  const stop = (): void => {
    site?.kill();
    putBack();
  };
  process.once("SIGINT", () => {
    stop();
    process.exit(130);
  });
  try {
    if (existsSync(".env")) process.loadEnvFile(".env");
    if (!process.env.ISSUER_SECRET) {
      await run("key:issuer");
      process.loadEnvFile(".env");
    }
    const owner = existsSync(mine) ? (JSON.parse(readFileSync(mine, "utf8")) as { issuer: string }).issuer : "";
    if (owner === issuerKey().publicKey()) copyFileSync(mine, "deployment.json");
    else {
      await run("deploy", "--", "--force", "--from-ledger");
      copyFileSync("deployment.json", mine);
    }
    say("Building the site");
    await build(false);
    site = spawn("npx", ["next", "start", "-p", PORT], { stdio: ["ignore", "ignore", "inherit"] });
    const here = `http://localhost:${PORT}`;
    for (let i = 0; !(await fetch(here).then((r) => r.ok, () => false)); i++) {
      if (i === 60) throw new Error("the site did not start here");
      await wait(1_000);
    }
    await run("demo", "--", here, "--own", "--no-site");
    if (ONLY) return;
    putBack();
    console.log(`\nThe same on a page: open ${here} (Ctrl+C stops it)\n`);
    await new Promise((done) => site!.on("close", done));
  } finally {
    stop();
  }
}

async function story(): Promise<void> {
  console.log("\nStub: cash today for shares you cannot sell, and a part of what the fund pays later.");
  console.log("Stellar testnet, test money. Ada and Ben each hold 10 shares that their fund says are worth 10.00.\n");
  const [ada, ben] = [new Holder(), new Holder()];
  say("Ada and Ben get test wallets, and the issuer approves their sales");
  await Promise.all([ada.start(), ben.start()]);
  const second = (async () => {
    const sold = await ben.sell();
    return { sold, end: await ben.end(sold.id, 100) };
  })();
  second.catch(() => {}); // it is awaited below

  const code = await server.getContractWasmByContractId(STUCK.pool).then((w) => crypto.subtle.digest("SHA-256", new Uint8Array(w)));
  check(Buffer.from(code).toString("hex") === linuxHashes().get("discount.wasm"), "The live pool runs the code in contracts/discount");

  const cash = cashNow(STUCK);
  const sold = await ada.sell();
  const sale = (await readSale(live.stub, sold.id))!;
  check((await ada.cash()) === cash, `Ada pressed once and has ${money(cash)} USDC. The pool took it out of Blend in the same transaction`, sold.hash);
  check((await balance(live.shares, sale.holder)) === ONE_PRESS && sale.claim === STUCK.pool, `Her 10 shares are locked in a contract of their own, for sale ${sold.id}`);

  say("A thief signs a transaction that would hand Ada's stub to him");
  const thief = await friendbot();
  const handOver = offerCall(live.stub, sold.id, "stub", thief.publicKey());
  // From Ada this same call would work, so all that stops him is her signature.
  const theft = await forceTx(thief, handOver, await simulate(ada.address, handOver));
  const after = (await readSale(live.stub, sold.id))!;
  const offered = await readOffer(live.stub, sold.id, "stub");
  const unsigned = /invalid_action|"auth"|Auth/.test(theft.reason);
  check(!theft.ok && theft.hash !== "" && unsigned && after.stub === ada.address && offered === "", "The ledger refused him, and the stub is still Ada's", theft.hash);

  say("Ada's fund turns out to be worth less than it said. It pays 60%");
  const bad = await ada.end(sold.id, 60);
  check(bad.sale.stage === "done" && bad.sale.paidIn === 6n * UNIT, `The fund paid 6.00. The lenders had paid ${money(cash)}, so they lose 1.00`, bad.paid);
  check((await ada.cash()) === cash, `Ada keeps ${money(cash)}. Had she waited, she would have 6.00`);

  say("Ben's fund pays everything it said");
  const { sold: his, end: good } = await second;
  const all = await ben.cash();
  check(good.sale.paidIn === 10n * UNIT && all === cash + good.sale.toSeller, `Ben had ${money(cash)} at once, and his stub paid ${money(good.sale.toSeller)} more`, good.stub);
  check(all > 8n * UNIT && all < 10n * UNIT, `Ben ends with ${money(all)}. Had he waited, he would have 10.00: that is the price of cash today (sale ${his.id})`);

  const at = (pay: number): string => percent(made(sumOf(ALL, { pay, share: 50 })));
  const less = (pay: number): string => percent(made(sumOf(CAREFUL, { pay, share: 50 })));
  const quote = LOWER.pool ? ((await view(LOWER.pool, "quote", i128(ONE_PRESS))) as bigint) : 0n;
  check(quote === cashNow(LOWER), "A second live pool pays 6.00 for the same shares, which suits lenders better");
  say(`On 23 real funds, lenders make ${at(70)} at 70% and ${at(60)} at 60%, before interest`);
  say(`Without one unusual fund: ${less(70)} and ${less(60)}. See docs/measure/guarantee.md`);
  if (RECORD) {
    const ids = [live.stub, live.stuckPool, live.stuckFund, live.pool60, live.fund, live.fakeFund, live.usdcFund, live.quarterlyFund, live.poolFund, live.pool].filter((id) => id !== undefined);
    const [adaSells, theft_, fundPays60, benSells, fundPays100, benTakesStub] = await Promise.all([sold.hash, theft.hash, bad.paid, his.hash, good.paid, good.stub].map(saveTx));
    const kept: Story = {
      at: new Date().toISOString(),
      issuer: live.issuer,
      seller: { ada: ada.address, ben: ben.address },
      thief: thief.publicKey(),
      sale: { ada: sold.id, ben: his.id },
      tx: { adaSells: adaSells!, theft: theft_!, fundPays60: fundPays60!, benSells: benSells!, fundPays100: fundPays100!, benTakesStub: benTakesStub! },
      contracts: await saveContracts(ids),
    };
    writeFileSync(RECORD, `${JSON.stringify(kept, null, 1)}\n`);
    say(`Kept this run, whole, in ${RECORD}`);
  }
  result(true);
  console.log(`\nPASS: ${passed} checks passed in ${Math.round((Date.now() - began) / 1000)} seconds`);
}

async function main(): Promise<void> {
  if (!OWN && live.issuer !== LIVE_ISSUER) throw new Error('deployment.json names your own copy. Start that with "npm run demo:own", or run "git checkout deployment.json" first');
  const site = ONLY ? Promise.resolve("") : build();
  site.catch(() => {}); // it is awaited after the story
  // Before anything else, so that nobody waits long to hear that there is no network.
  await server.getHealth().catch(() => {
    throw new Error("Stellar's testnet cannot be reached from here. Without a network, run: npm run judge");
  });
  try {
    await story();
  } catch (e) {
    if (!(e instanceof NoIssuer) || OWN || RECORD || RESULT) throw e; // those are about the live site
    await site.catch(() => {}); // two builds at once would write over each other
    return onThisComputer(e.message);
  }
  if (ONLY) return;
  await site;
  console.log("\nThe same on a page: open http://localhost:3000 (Ctrl+C stops it)\n");
  spawn("npm", ["run", "-s", "start"], { stdio: "inherit" }).on("close", (code) => process.exit(code ?? 0));
}

main().catch((e: unknown) => {
  result(false, e instanceof Error ? e.message : String(e));
  console.error(`\nFAILED: ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
