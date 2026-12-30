// The whole of Stub in one command, on Stellar testnet, with real transactions:
//
//   npm run demo
//
// Two people are stuck in the same fund and sell to the lenders' pool. For one the fund pays 60%
// in the end, for the other 100%. A thief tries to take what is not his. Every line is checked
// on the ledger, not taken from our server's word. Meanwhile the site is built, and then it starts.
//
// No key, no wallet, no Rust. It uses the live contracts. `npm run demo:own` makes your own.

import { spawn } from "node:child_process";
import live from "../deployment.json";
import { offerCall, readOffer, readSale, withdrawCall, type SaleView } from "../lib/calls";
import { UNIT, money } from "../lib/demo";
import { ALL, CAREFUL, made, percent, sumOf } from "../lib/funds";
import { linuxHashes } from "../lib/linux-build";
import { BLEND_USDC, LOWER, ONE_PRESS, STUCK, cashNow, collectCall, sellNowCall } from "../lib/pool";
import { askText, type Ask, type StepName } from "../lib/request";
import { Keypair, NETWORK, Transaction, balance, forceTx, friendbot, i128, sendCall, server, simulate, submit, txLink, view } from "../lib/stellar";

const SITE = process.argv.find((a) => a.startsWith("http")) ?? "https://stub-puce.vercel.app";
const LIVE_ISSUER = "GDADQT35PPPDM2IOIKZJ2IGWPD5TNNRJXHLJRUZXUIOURJMDDHMPUZF3";
const ONLY = process.argv.includes("--no-site");
const began = Date.now();
const clock = (): string => `${String(Math.round((Date.now() - began) / 1000)).padStart(3)}s`;
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

let passed = 0;
/** One line that was checked. Throws if it is not so. */
function check(ok: boolean, what: string, hash = ""): void {
  if (!ok) throw new Error(what);
  passed++;
  console.log(`${clock()}  ok  ${what}${hash ? `\n            ${txLink(hash)}` : ""}`);
}
const say = (what: string): void => console.log(`${clock()}      ${what}`);

/** Somebody with a new wallet. The test issuer's steps are asked of the live site. */
class Holder {
  readonly key = Keypair.random();
  readonly address = this.key.publicKey();
  private ticket = "";

  async ask(step: StepName, sale = 0, pays = 0): Promise<Record<string, string>> {
    const request: Ask = { step, pub: this.address, sale, percent: pays, expires: Math.floor(Date.now() / 1000) + 60 };
    const sig = Buffer.from(this.key.sign(Buffer.from(askText(request)))).toString("base64");
    const r = await fetch(`${SITE}/api/demo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...request, sig, ticket: this.ticket }),
      signal: AbortSignal.timeout(60_000),
    });
    const body = (await r.json()) as Record<string, string>;
    if (!r.ok) throw new Error(`our test issuer said: ${body.error ?? r.status}`);
    return body;
  }
  /** A wallet with 100 test shares, and the issuer's approval for the contract that will hold them. */
  async start(): Promise<void> {
    for (let i = 0; ; i++) {
      const got = await this.ask("now");
      const tx = new Transaction(got.xdr!, NETWORK);
      if (tx.operations.some((o) => o.source === this.address)) tx.sign(this.key);
      if ((await submit(tx)).ok) {
        this.ticket = got.ticket!;
        break;
      }
      if (i === 3) throw new Error("the testnet was busy. Please run this again");
    }
    await this.ask("approve");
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
function build(): Promise<string> {
  return new Promise((done, fail) => {
    const p = spawn("npm", ["run", "-s", "build"], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, STUB_BORROW: "1" } });
    let said = "";
    p.stdout.on("data", (d: Buffer) => (said += d.toString()));
    p.stderr.on("data", (d: Buffer) => (said += d.toString()));
    p.on("close", (code) => (code === 0 ? done(said) : fail(new Error(`the site did not build:\n${said.slice(-2_000)}`))));
  });
}

async function story(): Promise<void> {
  console.log("\nStub: cash today for shares you cannot sell, and a part of what the fund pays later.");
  console.log("Stellar testnet, test money. Ada and Ben each hold 10 shares that their fund says are worth 10.00.\n");
  const [ada, ben] = [new Holder(), new Holder()];
  const second = (async () => {
    await ben.start();
    const sold = await ben.sell();
    return { sold, end: await ben.end(sold.id, 100) };
  })();
  second.catch(() => {}); // it is awaited below

  const code = await server.getContractWasmByContractId(live.stuckPool).then((w) => crypto.subtle.digest("SHA-256", new Uint8Array(w)));
  check(Buffer.from(code).toString("hex") === linuxHashes().get("discount.wasm"), "The live pool runs the code in contracts/discount");

  say("Ada gets a test wallet, and the issuer approves her sale");
  await ada.start();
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
  console.log(`\nPASS: ${passed} checks passed in ${Math.round((Date.now() - began) / 1000)} seconds`);
}

async function main(): Promise<void> {
  if (live.issuer !== LIVE_ISSUER) throw new Error('deployment.json names your own copy. Start that with "npm run demo:own", or run "git checkout deployment.json" first');
  const site = ONLY ? Promise.resolve("") : build();
  site.catch(() => {}); // it is awaited after the story
  await story();
  if (ONLY) return;
  await site;
  console.log("\nThe same on a page: open http://localhost:3000 (Ctrl+C stops it)\n");
  spawn("npm", ["run", "-s", "start"], { stdio: "inherit" }).on("close", (code) => process.exit(code ?? 0));
}

main().catch((e: unknown) => {
  console.error(`\nFAILED: ${e instanceof Error ? e.message : e}`);
  console.error("This demo asks the live site for the test issuer's steps. Your own copy needs nobody: npm run demo:own");
  process.exit(1);
});
