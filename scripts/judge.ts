// Checks what the README claims, one line at a time, with no network, no key and no Rust:
//
//   npm run judge
//
// It reads what is kept in this repository: the contract files that GitHub built, a whole run of
// `npm run demo` with its signed transactions, the robot's record of its visits, and the numbers
// behind the tables. Then it runs the unit tests. It prints PASS or FAIL for each claim.
//
//   npm run judge -- --live
//
// does the same, and then asks testnet and the live site about the same things.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Deployment } from "../lib/deploy";
import { BUILT } from "../lib/built";
import { UNIT, money } from "../lib/demo";
import { codeOf, gained, readTx, type Story } from "../lib/evidence";
import { ALL, CAREFUL, FUNDS, MORE, made, percent, sumOf, type RealFund } from "../lib/funds";
import { linuxHashes } from "../lib/linux-build";
import { LOWER, ONE_PRESS, STUCK, cashNow, ending } from "../lib/pool";
import { i128, view } from "../lib/stellar";
import { LOCKED, addresses, whole } from "../lib/stuck-view";
import { page, type Run } from "./record";

const LIVE = process.argv.includes("--live");
const SITE = "https://stub-puce.vercel.app";
const PROOF = "https://raw.githubusercontent.com/Non19614/stub/proof/visits.json";
const text = (f: string): string => readFileSync(f, "utf8");
const json = <T>(f: string): T => JSON.parse(text(f)) as T;
const sha = (f: string): string => createHash("sha256").update(readFileSync(f)).digest("hex");

let passed = 0;
let failed = 0;
/** One claim. `how` does the check, throws if it is not so, and says what it looked at. */
async function claim(says: string, how: () => string | Promise<string>): Promise<void> {
  try {
    const seen = await how();
    passed++;
    console.log(`PASS  ${says}\n      ${seen}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${says}\n      ${e instanceof Error ? e.message.split("\n")[0] : e}`);
  }
}
function must(ok: boolean, otherwise: string): void {
  if (!ok) throw new Error(otherwise);
}
/** The README has to say this, or the check is about something else than what a reader sees. */
function said(words: string, file = "README.md"): void {
  must(text(file).includes(words), `${file} does not say "${words}"`);
}

/** Which file each live contract runs. */
const runs = (d: Deployment): [string, string][] =>
  ([
    [d.stub, "sale.wasm"],
    [d.stuckPool, "discount.wasm"],
    [d.pool60, "discount.wasm"],
    [d.stuckFund, "stated.wasm"],
    [d.pool, "pool.wasm"],
    [d.fund, "fund.wasm"],
    [d.fakeFund, "fund.wasm"],
    [d.usdcFund, "fund.wasm"],
    [d.quarterlyFund, "quarterly.wasm"],
    [d.poolFund, "quarterly.wasm"],
  ] as [string | undefined, string][]).filter((x): x is [string, string] => !!x[0]);

const USDC = "USDC";
const SHARES = "TFUND";

async function offline(): Promise<void> {
  const live = json<Deployment>("deployment.json");
  const story = json<Story>("evidence/story.json");
  const want = linuxHashes();
  const read = (k: keyof Story["tx"]) => readTx(story.tx[k]);
  const { ada, ben } = story.seller;

  console.log("\nThe contracts");
  await claim("The contract files here are the ones GitHub builds from this source", () => {
    for (const [file, hash] of want) {
      must(sha(join("evidence/contracts", file)) === hash, `${file} does not match contracts/linux.sha256`);
      must(BUILT[file.replace(".wasm", "") as keyof typeof BUILT] === hash, `the site shows another hash for ${file}`);
    }
    return `${want.size} files in evidence/contracts, hashed now, against contracts/linux.sha256`;
  });
  await claim("The live contracts run those files", () => {
    must(live.issuer === story.issuer, 'deployment.json names your own copy. Run "git checkout deployment.json"');
    for (const [id, file] of runs(live)) must(codeOf(id, story.contracts[id] ?? "") === want.get(file), `${id} ran other code than ${file}`);
    return `${runs(live).length} contracts in deployment.json, by the ledger's own entries, kept ${story.at.slice(0, 10)}`;
  });

  console.log("\nOne press, a thief and two endings: a whole run, kept");
  await claim("The run's transactions are whole: nothing in them was changed", () => {
    const all = Object.values(story.tx).map(readTx);
    must(new Set(Object.values(story.tx).map((t) => t.hash)).size === all.length, "one transaction is there twice");
    return `${all.length} transactions: each hash made again from its contents, each signature checked, every event checked against its result`;
  });
  await claim("One press pays a seller 7.00, and locks the shares, in one transaction", () => {
    const r = read("adaSells");
    must(r.ok && r.source === ada, "it is not Ada's own transaction");
    must(gained(r, ada, USDC) === 7n * UNIT && gained(r, ada, SHARES) === -10n * UNIT, "she did not get 7.00 for 10 shares");
    must(gained(r, live.stuckPool!, USDC) === 0n && r.moves.some((m) => m.to === live.stuckPool && m.amount === 7n * UNIT), "the pool did not take its cash out of Blend");
    return `10 shares out, ${money(gained(r, ada, USDC))} USDC in, out of Blend: ${story.tx.adaSells.hash}`;
  });
  await claim("A thief cannot take the stub", () => {
    const r = read("theft");
    must(!r.ok && r.source === story.thief && r.source !== ada && r.moves.length === 0, "it was not refused");
    return `his own signed transaction is on the ledger, as failed: ${story.tx.theft.hash}`;
  });
  await claim("The fund pays 60%: the seller keeps 7.00, and the lenders lose 1.00", () => {
    const r = read("fundPays60");
    must(r.ok && r.moves.some((m) => m.from === live.stuckFund && m.amount === 6n * UNIT), "the fund did not pay 6.00");
    const back = r.moves.filter((m) => m.from === live.stub && m.to === live.stuckPool).reduce((n, m) => n + m.amount, 0n);
    must(back === 6n * UNIT && gained(r, ada, USDC) === 0n, "the pool did not get all of it");
    return `6.00 from the fund, all of it to the lenders, who had paid 7.00: ${story.tx.fundPays60.hash}`;
  });
  await claim("The fund pays 100%: the stub pays about 1.50 more", () => {
    const [first, paid, last] = [read("benSells"), read("fundPays100"), read("benTakesStub")];
    const stub = gained(last, ben, USDC);
    must(first.ok && paid.ok && last.ok && gained(first, ben, USDC) === 7n * UNIT, "Ben did not get 7.00 first");
    must(paid.moves.some((m) => m.from === live.stuckFund && m.amount === 10n * UNIT), "the fund did not pay 10.00");
    const back = paid.moves.filter((m) => m.from === live.stub && m.to === live.stuckPool).reduce((n, m) => n + m.amount, 0n);
    must(back + stub === 10n * UNIT, "the lenders' part and the seller's part are not all of the 10.00");
    must(stub > 14n * (UNIT / 10n) && stub <= 15n * (UNIT / 10n), `the stub paid ${money(stub)}`);
    return `10.00 in: ${money(back)} to the lenders and ${money(stub)} to the seller, nothing left over: ${story.tx.benTakesStub.hash}`;
  });

  console.log("\nThe numbers in the README");
  await claim("The table of three endings", () => {
    const row = (p: number): string => {
      const e = ending(STUCK, p);
      const mine = e.stub > 0n ? `**${money(e.seller)}**: ${money(cashNow(STUCK))} on day one, ${money(e.stub)} later` : `**${money(e.seller)}**, all of it on day one`;
      return `| ${p}% | ${money(e.waited)} | ${mine} | ${e.lenders < 0n ? "lose" : "make"} ${money(e.lenders < 0n ? -e.lenders : e.lenders)} |`;
    };
    for (const p of [60, 80, 100]) said(row(p));
    return "60%, 80% and 100%, worked out again from the contract's rule";
  });
  await claim("What lenders would have made on 23 real funds that closed", () => {
    must(FUNDS.length === 10 && MORE.length === 13 && ALL.length === 23 && CAREFUL.length === 22, "the funds were counted wrongly");
    const words = (funds: readonly RealFund[], pay: number): string => {
      const p = percent(made(sumOf(funds, { pay, share: 50 })));
      return `${p.startsWith("+") ? "make" : "lose"} ${p.slice(1)}`;
    };
    const lines = text("README.md").split("\n");
    for (const [funds, name] of [[FUNDS, "First test"], [MORE, "Second test"], [ALL, "All 23"], [CAREFUL, "All but BRIX"]] as const) {
      const cells = (lines.find((l) => l.startsWith(`| ${name}`)) ?? "").split("|");
      for (const [i, pay] of [[2, 70], [3, 60]] as const) must((cells[i] ?? "").includes(words(funds, pay)), `"${name}" at ${pay}% should say "${words(funds, pay)}"`);
    }
    return "eight results, from what each fund said and paid, in lib/funds.ts";
  });
  await claim("Two fund tokens on Stellar are locked until 2029, with 1,270 addresses between them", () => {
    const n = LOCKED.reduce((sum, t) => sum + addresses(t), 0);
    said(`${whole(n)} addresses between them`);
    must(LOCKED.length === 2, `${LOCKED.length} are locked`);
    return `${LOCKED.length} tokens, ${whole(n)} addresses, in public/measure/stuck.json`;
  });

  console.log("\nThe robot that uses the live site");
  await claim("It records every visit, faults included", () => {
    const branch = spawnSync("git", ["show", "origin/proof:visits.json"], { encoding: "utf8", maxBuffer: 1 << 28 });
    const own = json<Run[]>("evidence/visits.json");
    const seen = branch.status === 0 ? (JSON.parse(branch.stdout) as Run[]) : own;
    must(own.every((r, i) => JSON.stringify(seen[i]) === JSON.stringify(r)), "an older visit was changed or removed");
    const all = seen.flatMap((r) => r.visits);
    const bad = seen.filter((r) => r.robot || [...r.visits, ...r.checks].some((v) => !v.ok));
    const shown = page(seen);
    must(shown.includes(`**${seen.length} visits, ${seen.length - bad.length} without any fault, ${bad.length} with one.**`), "the page counts them differently");
    for (const r of bad) must(shown.includes(`### ${r.at.slice(0, 10)} ${r.at.slice(11, 16)} UTC`), `the fault of ${r.at} is not shown`);
    const links = all.flatMap((v) => v.steps).filter((s) => s.link).length;
    return `${seen.length} visits since ${seen[0]!.at.slice(0, 10)}, ${all.filter((v) => v.ok).length} of ${all.length} tries worked, ${links} linked transactions (${branch.status === 0 ? 'the branch "proof"' : "evidence/visits.json"})`;
  });

  console.log("\nThe code");
  // The numbers in these two lines are checked against a count, so they cannot fall behind the code.
  const tests = 179;
  await claim(`${tests} contract tests`, () => {
    let n = 0;
    for (const c of readdirSync("contracts")) {
      const src = join("contracts", c, "src");
      if (existsSync(src)) for (const f of readdirSync(src)) n += text(join(src, f)).match(/^\s*#\[test\]/gm)?.length ?? 0;
    }
    must(n === tests, `${n} tests counted, and this line says ${tests}`);
    said(`${n} contract tests`);
    return `${n} tests counted in contracts/. Running them needs Rust: npm run contracts:test`;
  });
  const bugs = 234;
  const caught = 231;
  await claim(`${bugs} bugs planted on purpose, ${caught} caught`, () => {
    const r = spawnSync("npx", ["tsx", "scripts/breaks.ts", "--list"], { encoding: "utf8", shell: process.platform === "win32" });
    const [, n, harmless] = /^(\d+) breaks, (\d+) harmless$/m.exec(r.stdout) ?? [];
    must(!!n, "scripts/breaks.ts could not list them");
    must(Number(n) === bugs && Number(n) - Number(harmless) === caught, `${n} planted and ${harmless} harmless, and this line says ${bugs} and ${caught}`);
    said(`[${n} bugs planted on purpose](scripts/breaks.ts): ${Number(n) - Number(harmless)} caught`);
    return `${n} found in scripts/breaks.ts, ${harmless} of them named there as harmless. Running them needs Rust: npm run breaks`;
  });
  await claim("15 faults found in our own audit, each with a test that is there", () => {
    const rows = text("AUDIT.md").split("\n").filter((l) => /^\| .*`\w+` \|$/.test(l));
    const from = "contracts/sale/src/";
    const code = readdirSync(from).map((f) => text(from + f)).join("\n");
    for (const l of rows) must(code.includes(`fn ${/`(\w+)` \|$/.exec(l)![1]}()`), `no test for: ${l}`);
    said(`${rows.length} faults found`);
    return `${rows.length} rows in AUDIT.md`;
  });
  await claim("Every file that the README links to is there", () => {
    let n = 0;
    for (const f of ["README.md", "AGENTS.md", "LIMITS.md", "AUDIT.md", "docs/details.md"]) {
      for (const [, to] of text(f).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) {
        n++;
        must(existsSync(join(dirname(f), to!)), `${f} links to ${to}, which is not there`);
      }
    }
    return `${n} links in five files`;
  });
  await claim("The unit tests pass", () => {
    const r = spawnSync("npm", ["run", "-s", "test:unit"], { encoding: "utf8", shell: process.platform === "win32" });
    const n = (w: string): string => new RegExp(`^(?:# |ℹ )${w} (\\d+)$`, "m").exec(r.stdout)?.[1] ?? "?";
    must(r.status === 0, `${n("fail")} failed`);
    said(`# ${n("tests")} tests of the app`);
    return `${n("pass")} of ${n("tests")}`;
  });
}

async function online(): Promise<void> {
  console.log("\nThe same, asked of testnet and the live site now");
  const live = json<Deployment>("deployment.json");
  const story = json<Story>("evidence/story.json");
  await claim("The run that is kept here is on the ledger, the same in every byte", async () => {
    const now = await Promise.all(
      Object.values(story.tx).map(async (t) => {
        // Horizon keeps every transaction since testnet was last started again. The RPC keeps a week.
        const r = await fetch(`https://horizon-testnet.stellar.org/transactions/${t.hash}`, { signal: AbortSignal.timeout(20_000) });
        if (!r.ok) throw new Error(`testnet answered ${r.status} for ${t.hash}. Testnet is started again a few times a year, and then it has no history`);
        const g = (await r.json()) as { envelope_xdr: string; result_xdr: string; ledger: number };
        return g.envelope_xdr === t.envelope && g.result_xdr === t.result && g.ledger === t.ledger;
      }),
    );
    must(now.every(Boolean), "the ledger has something else");
    return `${now.length} transactions, compared with Stellar's own`;
  });
  await claim("The live contracts run this source now, and Stellar Registry agrees", () => {
    const r = spawnSync("npm", ["run", "-s", "check:live"], { encoding: "utf8", shell: process.platform === "win32" });
    must(r.status === 0, (r.stdout + r.stderr).trim().split("\n").at(-1) ?? "it did not run");
    return "npm run check:live";
  });
  await claim("The two live pools pay 70% and 60% of what the fund says, today", async () => {
    for (const o of [STUCK, LOWER]) must(((await view(o.pool, "quote", i128(ONE_PRESS))) as bigint) === cashNow(o), `${o.pool} pays something else`);
    return `${money(cashNow(STUCK))} and ${money(cashNow(LOWER))} for 10 shares, asked of ${live.stuckPool!.slice(0, 8)}… and ${live.pool60!.slice(0, 8)}…`;
  });
  await claim("Every transaction on the page /check is on the ledger", async () => {
    const all = [...text("app/check/page.tsx").matchAll(/\$\{TX\}\/([0-9a-f]{64})/g)].map((m) => m[1]!);
    must(all.length > 0, "the page names none");
    for (const h of all) {
      const r = await fetch(`https://horizon-testnet.stellar.org/transactions/${h}`, { signal: AbortSignal.timeout(20_000) });
      must(r.ok && ((await r.json()) as { successful: boolean }).successful, `testnet has no such transaction: ${h}`);
    }
    return `${all.length} transactions`;
  });
  await claim("The robot's record on GitHub still has every visit kept here", async () => {
    const r = await fetch(PROOF, { signal: AbortSignal.timeout(30_000) });
    must(r.ok, `GitHub answered ${r.status}`);
    const now = (await r.json()) as Run[];
    must(json<Run[]>("evidence/visits.json").every((v, i) => JSON.stringify(now[i]) === JSON.stringify(v)), "an older visit was changed or removed");
    return `${now.length} visits, the last ${now.at(-1)!.at.slice(0, 16).replace("T", " ")} UTC`;
  });
  await claim("The live site answers", async () => {
    const r = await fetch(`${SITE}/now`, { signal: AbortSignal.timeout(30_000) });
    must(r.ok, `it answered ${r.status}`);
    return `${SITE}/now`;
  });
}

async function main(): Promise<void> {
  console.log(`Stub: what the README claims, checked ${LIVE ? "here and on testnet" : "here, with no network"}.`);
  await offline();
  if (LIVE) await online();
  console.log(`\n${failed ? "FAILED" : "PASS"}: ${passed} of ${passed + failed} claims`);
  if (!LIVE) console.log("The kept run cannot be changed without it showing. That the ledger has it, and that the robot's record is the one on GitHub, takes the network: npm run judge -- --live");
  process.exit(failed ? 1 : 0);
}

void main();
