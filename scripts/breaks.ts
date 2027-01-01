// Breaks the contracts on purpose, one line at a time, and checks that a test notices.
// `cargo mutants` changes signs and values. This does what that tool does not: it
// deletes whole lines, such as "the seller must sign", and sends money to the wrong
// person. It works on a copy, never on the real files.
//
// Needs cargo-nextest and the Stellar CLI. Takes about ten minutes.
// Run: npm run breaks

import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Name = "sale" | "holder" | "fund" | "quarterly" | "pool" | "stated" | "discount";
interface Break {
  file: Name;
  at: number;
  old: string;
  put: string;
  why: string;
}
/** Changes nothing that anyone could notice. */
const HARMLESS = new Map([["holder: if got > 0 -> if got >= 0", "a payment of zero is sent, then refused as an empty payout"],
  ["discount:336 not refused: return Err(Error::TooSmall);", "a unit would have to be worth ten million times what it cost"],
  ["pool:286 not refused: return Err(Error::TooSmall);", "a unit would have to be worth ten million times what it cost"]]);

const dir = mkdtempSync(join(tmpdir(), "stub-breaks-"));
cpSync("contracts", dir, { recursive: true, filter: (f) => !/target\/(?!wasm32v1-none(\/release(\/\w+\.wasm)?)?$)/.test(f) });
const path = (f: Name): string => join(dir, f, "src/lib.rs");
const source: Record<Name, string> = {
  sale: readFileSync(path("sale"), "utf8"),
  holder: readFileSync(path("holder"), "utf8"),
  fund: readFileSync(path("fund"), "utf8"),
  quarterly: readFileSync(path("quarterly"), "utf8"),
  pool: readFileSync(path("pool"), "utf8"),
  stated: readFileSync(path("stated"), "utf8"),
  discount: readFileSync(path("discount"), "utf8"),
};
const all: Break[] = [];
const line = (s: string, at: number): number => s.slice(0, at).split("\n").length;

/** Every place where `what` is found, deleted. */
function del(file: Name, what: RegExp, why: string): void {
  let n = 0;
  for (const m of source[file].matchAll(what)) {
    n++;
    all.push({ file, at: m.index, old: m[0], put: "", why: `${file}:${line(source[file], m.index)} ${why}: ${m[0].trim().split("\n").at(m[0].includes("return Err") ? -2 : 0)!.trim()}` });
  }
  if (!n) throw new Error(`nothing in ${file} matches ${what}`);
}
/** The first `old`, replaced. */
function put(file: Name, old: string, now: string, why = `${file}: ${old.trim().split("\n")[0]} -> ${now.trim().split("\n")[0]}`): void {
  const at = source[file].indexOf(old);
  if (at < 0) throw new Error(`not in ${file}: ${old}`);
  all.push({ file, at, old, put: now, why });
}

for (const f of ["sale", "holder", "fund", "quarterly", "pool", "stated", "discount"] as const) del(f, /^[^\n/]*require_auth\(\);\n/gm, "nobody has to sign");
del("sale", /^ {8}if [^{]*\{\n(?: {12}\/\/[^\n]*\n)* {12}return Err\(Error::\w+\);\n {8}\}\n/gm, "not refused");
del("sale", /^ {8}check_shares\(&e, &s\)\?;\n/gm, "shares not checked");
del("sale", /^ +s\.(stage|principal|interest_raw|payable|accrued_at|claim|t\.seller_cutoff|t\.bids_close) \+?= [^;\n]*;[^\n]*\n/gm, "not recorded");
del("sale", /^ +(s\.left -= n|put\(&?e, id, &s\)|set_best\(.*\)|e\.storage\(\)\.persistent\(\)\.(set\(&k, &0i128\)|remove\(.*\)));\n/gm, "not recorded");
del("sale", /^ +credit\(&?e, .*\);\n/gm, "money forgotten");
del("sale", /^ +accrue\(&mut .*\);\n/gm, "interest not counted");

// The split itself. contracts/sale/src/test_split.rs makes up thousands of payouts for these.
put("sale", "(got - owed) * s.t.seller_bps as i128 / 10_000\n", "((got - owed) * s.t.seller_bps as i128 + 9_999) / 10_000\n", "sale: the stub is rounded up, in every payout");
put("sale", "(got - owed) * s.t.seller_bps as i128 / 10_000\n", "got * s.t.seller_bps as i128 / 10_000\n", "sale: the stub is a share of everything, before the lenders are repaid");
put("sale", "let to_buyer = got - seller_cut;", "let to_buyer = got - seller_cut - (got - owed).max(0) % 2;", "sale: an odd unit is given to nobody");
put("sale", "let to_interest = got.min(due);", "let to_interest = 0;", "sale: principal is repaid before interest");
put("sale", "s.principal -= got - to_interest;", "s.principal -= got;", "sale: interest that is paid counts as principal too");
put("sale", "&owner(&s, Part::Stub), seller_cut", "&owner(&s, Part::Claim), seller_cut", "sale: the stub's money goes to the buyer");
put("sale", "&owner(&s, Part::Claim), to_buyer", "&owner(&s, Part::Stub), to_buyer", "sale: the buyer's money goes to the stub");
put("sale", "&owner(&s, Part::Stub), seller_cut", "&s.t.seller, seller_cut", "sale: the first seller is paid after passing the stub on");
put("sale", ".send(&s.t.shares, &s.stub, &n)", ".send(&s.t.shares, &s.t.seller, &n)", "sale: shares go back to the first seller");
put("sale", "got.min(due)", "got");
put("sale", "held.min(s.left)", "held");
put("sale", "now.saturating_sub(s.accrued_at)", "now");
put("sale", "cash.balance(&me) - before", "cash.balance(&me)");
put("sale", "&n, &id)", "&n, &1u32)", "sale: uses another sale's payout");
put("sale", "MIN_RAISE_BPS + 9_999", "MIN_RAISE_BPS");
put("holder", "s.require_auth();\n    s\n", "s.require_auth();\n    e.current_contract_address()\n", "holder: pays itself");
put("holder", "&to, &n)", "&to, &(n - 1))");
put("holder", "cash.balance(&me) - before", "cash.balance(&me)");
put("holder", "- before", "+ before");
put("holder", "e.storage().instance().set(&STUB, &stub);", "", "holder: forgets who it obeys");
put("holder", "token::Client::new(&e, &token_id).transfer(&e.current_contract_address(), &to, &n);", "", "holder: sends nothing");
put("holder", "FundClient::new(&e, &fund).redeem(&me, &n, &key);", "", "holder: never asks the fund");
put("holder", "            cash.transfer(&me, &stub, &got);\n", "", "holder: keeps the payout");
for (const x of ["if got == 0", "if got < 0", "if got >= 0"]) put("holder", "if got > 0", x);
put("fund", "if !cfg.open", "if cfg.open");
put("fund", "n * cfg.rate_bps / 10_000", "(n + cfg.rate_bps) / 10_000");
put("fund", "Ok(out)", "Ok(0)");
put("fund", "        token::Client::new(&e, &m.shares).transfer(&holder, &me, &n);\n", "", "fund: takes no shares");
put("fund", "        token::Client::new(&e, &m.cash).transfer(&me, &holder, &out);\n", "", "fund: pays nothing");
put("fund", ".map(|c: Cfg| c.open)", ".map(|_: Cfg| true)");
put("fund", ".map(|c: Cfg| c.open)", ".map(|_: Cfg| false)");
put("fund", ".unwrap_or(false)", ".unwrap_or(true)");
put("quarterly", "since % r.every < r.window", "since % r.every <= r.window");
put("quarterly", "since % r.every < r.window", "true", "quarterly: the window never shuts");
put("quarterly", "since / r.every", "0u64", "quarterly: the limit never starts again");
put("quarterly", "if q == quarter", "if q <= quarter", "quarterly: an old quarter counts against a new one");
put("quarterly", "total > r.limit", "total >= r.limit");
put("quarterly", "total > r.limit", "n > r.limit", "quarterly: the limit is per request");
put("quarterly", "r.limit - used(&e, &holder, q)", "r.limit", "quarterly: shows room that is not there");
put("quarterly", "n * r.price_bps / 10_000", "n", "quarterly: always pays the full price");
put("quarterly", "            .set(&Key::Used(holder.clone()), &(quarter, total));\n", "            .set(&Key::Used(e.current_contract_address()), &(quarter, total));\n", "quarterly: writes the use down under another name");
put("quarterly", "        token::Client::new(&e, &r.shares).transfer(&holder, &me, &n);\n", "", "quarterly: takes no shares");
put("quarterly", "        token::Client::new(&e, &r.cash).transfer(&me, &holder, &pays);\n", "", "quarterly: pays nothing");
for (const bad of ["r.window == 0 || ", "r.window > r.every || ", "r.limit <= 0 || ", " || r.price_bps <= 0"]) {
  put("quarterly", bad, "", `quarterly: accepts rules with ${bad.replaceAll("||", "").trim()}`);
}

del("pool", /^ {8}if [^{]*\{\n(?: {12}\/\/[^\n]*\n)* {12}return Err\(Error::\w+\);\n {8}\}\n/gm, "not refused");
del("pool", /^ +(put_totals\(&e, &t\)|store\.set\(.*\)|e\.storage\(\)\.persistent\(\)\.set\(.*\)|t\.\w+ [+-]= .*);\n/gm, "not recorded");
put("pool", "in_blend(&e, &s) + t.face", "in_blend(&e, &s) + t.cost", "pool: joining just before a payout is cheap");
put("pool", "(free + t.cost)", "(free + t.face)", "pool: leaving pays for what has not come in");
put("pool", "cash * t.units / worth", "cash");
put("pool", "rate / RATE_ONE", "RATE_ONE / RATE_ONE", "pool: does not count Blend's interest");
put("pool", "limits.pay_bps / BPS", "limits.pay_bps / (BPS - 1)");
put("pool", "        blend(&e, &s, SUPPLY, &me, cash);\n", "", "pool: a lender's cash is not lent out");
put("pool", "            blend(&e, &s, SUPPLY, &me, got);\n", "", "pool: the fund's cash is not lent out again");
put("pool", "blend(&e, &s, WITHDRAW, &lender, cash)", "blend(&e, &s, WITHDRAW, &e.current_contract_address(), cash)", "pool: a lender's cash stays in the pool");
put("pool", "held.min(sale(\"left\"))", "sale(\"left\")", "pool: counts shares that were taken back");
put("pool", "rest.min(sale(\"principal\"))", "sale(\"principal\")", "pool: counts a loss at what it cost");
put("pool", "paid - c.counted", "paid", "pool: counts the same cash twice");
put("pool", "&face(&s, n)", "&0i128", "pool: takes any price from the fund");
put("pool", "part.min(in_blend)", "part", "pool: offers cash that Blend does not have");
put("pool", "* s.limits.sale_bps / BPS", "* BPS / BPS", "pool: one sale can take all of it");
put("pool", "close.saturating_add(CUTOFF_SECS)", "close", "pool: the seller need not wait a day to make the fund pay");

for (const f of ["stated", "discount"] as const) {
  del(f, /^ {8}if [^{]*\{\n(?: {12}\/\/[^\n]*\n)* {12}return Err\((?:Error|FundError)::\w+\);\n {8}\}\n/gm, "not refused");
}
del("stated", /^ +meta\(&e\)\.admin\.require_auth\(\);\n/gm, "anyone can");
put("stated", "            store.remove(&k);\n", "", "stated: the fund cannot stop paying");
del("discount", /^ +(put_totals\(&e, &t\)|store\.set\(.*\)|e\.storage\(\)\.persistent\(\)\.set\(.*\)|t\.\w+ [+-]= .*);\n/gm, "not recorded");
put("discount", "+ high(&s, &t, value)", "+ low(&t, value)", "discount: joining just before a payout is cheap");
put("discount", "let waits = low(&t, stated(&e, &s).unwrap_or(0));", "let waits = t.cost;", "discount: leaving ignores what the fund says");
put("discount", "t.cost.min(t.shares * value / BPS)", "t.shares * value / BPS", "discount: leaving pays for what has not come in");
put("discount", "(BPS - s.limits.seller_bps as i128) / BPS", "BPS / BPS + 0 * s.limits.seller_bps as i128", "discount: who joins pays for the sellers' part");
put("discount", " && v.bps <= s.limits.top_bps", "", "discount: goes by a wild value");
put("discount", " && age <= s.limits.max_age", "", "discount: goes by an old value");
put("discount", "v.bps > 0 && ", "", "discount: goes by a value of nothing");
put("discount", "s.limits.pay_bps / BPS", "BPS / BPS", "discount: pays the whole stated value");
put("discount", "        blend(&e, &s, SUPPLY, &me, cash);\n", "", "discount: a lender's cash is not lent out");
put("discount", "            blend(&e, &s, SUPPLY, &me, got);\n", "", "discount: the fund's cash is not lent out again");
put("discount", "held.min(sale(\"left\"))", "sale(\"left\")", "discount: counts shares that were taken back");
put("discount", "sale(\"principal\") * rest / of", "sale(\"principal\")", "discount: shares taken back keep their cost");
put("discount", "paid - c.counted", "paid", "discount: counts the same cash twice");
put("discount", "part.min(in_blend)", "part", "discount: offers cash that Blend does not have");
put("discount", "s.limits.sale_bps / BPS", "BPS / BPS", "discount: one sale can take all of it");
put("discount", "close.saturating_add(CUTOFF_SECS)", "close", "discount: the seller need not wait a day");
put("discount", "if pays { there } else { 0 }", "there", "discount: hands shares in before the fund pays");

const run = (cmd: string, ...args: string[]): { ok: boolean; out: string } => {
  const r = spawnSync(cmd, args, {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    env: { ...process.env, CARGO_PROFILE_TEST_OPT_LEVEL: "0", CARGO_PROFILE_TEST_DEBUG: "0" },
  });
  if (r.error) throw r.error;
  return { ok: r.status === 0, out: r.stdout + r.stderr };
};
// The tests run these two as real compiled code, so they are built again after each change.
const COMPILED: readonly Name[] = ["holder", "stated"];
const build = (name: Name) => run("stellar", "contract", "build", "--package", name);
const quick = () => run("cargo", "nextest", "run", "-E", "not test(random_sequences)");
const full = () => run("cargo", "nextest", "run");

function main(): void {
  if (process.argv.includes("--list")) {
    rmSync(dir, { recursive: true });
    return console.log(`${all.length} breaks, ${all.filter((b) => HARMLESS.has(b.why)).length} harmless`);
  }
  const only = process.argv[2];
  if (only) all.splice(0, all.length, ...all.filter((b) => b.file === only));
  console.log(`${all.length} breaks, in ${dir}`);
  if (!COMPILED.every((name) => build(name).ok) || !quick().ok) throw new Error("the unbroken contracts do not pass");
  let caught = 0;
  const missed: string[] = [];
  const unusable: string[] = [];
  for (const b of all) {
    const s = source[b.file];
    writeFileSync(path(b.file), s.slice(0, b.at) + b.put + s.slice(b.at + b.old.length));
    const compiled = COMPILED.includes(b.file);
    const built = compiled ? build(b.file).ok : true;
    let r = built ? quick() : { ok: false, out: "could not compile" };
    if (r.ok) r = full(); // the slow random tests have the last word
    if (r.out.includes("could not compile")) unusable.push(b.why);
    else if (r.ok) missed.push(b.why);
    else caught++;
    writeFileSync(path(b.file), s);
    if (compiled) build(b.file);
  }
  const open = missed.filter((m) => !HARMLESS.has(m));
  for (const m of missed) console.log(`missed: ${m}${HARMLESS.has(m) ? ` (harmless: ${HARMLESS.get(m)})` : ""}`);
  for (const u of unusable) console.log(`does not compile, so not counted: ${u}`);
  console.log(`caught ${caught} of ${all.length - unusable.length}`);
  console.log(open.length ? `FAILED: ${open.length} break(s) that no test notices` : "PASS: every break that matters is noticed");
  process.exit(open.length ? 1 : 0);
}

main();
