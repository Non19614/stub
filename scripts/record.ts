// Adds the robot's visit to the record, and writes the page people read. It uses no
// packages, because this is the only part of the job that may write to GitHub.
//
// Run: node scripts/record.ts <visit.json> <folder of the record> <link to the job>

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export interface Visit {
  way:
    | "sell"
    | "buy"
    | "buy with USDC from Arc"
    | "sell to another visitor"
    | "sell in a quarterly fund"
    | "sell to the pool in one press"
    | "sell at a discount, the fund pays 100%"
    | "sell at a discount, the fund pays 80%"
    | "sell at a discount, the fund pays 60%"
    | "sell to the pool that pays 60%"
    | "lend to the pool"
    | "lend to the pool that pays 60%"
    | "open a pool for a new fund, and sell to it";
  ok: boolean;
  seconds: number;
  /** 0 when the visit was not about a sale. */
  sale: number;
  error: string;
  steps: { what: string; ms: number; link: string }[];
}
export interface Check {
  what: string;
  ok: boolean;
  said: string;
}
export interface Run {
  at: string;
  site: string;
  visits: Visit[];
  checks: Check[];
  /** The job's own log on GitHub. */
  job?: string;
  /** Set when the robot stopped before it could visit. */
  robot?: string;
}

const WAYS: Visit["way"][] = ["sell", "buy", "buy with USDC from Arc", "sell to another visitor", "sell in a quarterly fund", "sell to the pool in one press", "sell at a discount, the fund pays 100%", "sell at a discount, the fund pays 80%", "sell at a discount, the fund pays 60%", "sell to the pool that pays 60%", "lend to the pool", "lend to the pool that pays 60%", "open a pool for a new fund, and sell to it"];
/** The robot learned two more ways on 29 December 2026, and eight on the 30th, so earlier runs have fewer. */
const FEWEST = 3;
const good = (r: Run): boolean => !r.robot && r.visits.length >= FEWEST && [...r.visits, ...r.checks].every((x) => x.ok);
/** Text from a page or a network, made harmless in a Markdown table. */
const safe = (s: string): string => s.replace(/[\r\n]+/g, " ").replace(/[\\`*_{}[\]<>()#|!~$@]/g, "\\$&").slice(0, 300);
const link = (text: string, url: string): string => (/^https:\/\/[\w./-]+$/.test(url) ? `[${text}](${url})` : text);
const median = (ns: number[]): number => {
  const s = [...ns].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const when = (at: string): string => `${at.slice(0, 10)} ${at.slice(11, 16)}`;

function cell(r: Run, way: Visit["way"]): string {
  const v = r.visits.find((x) => x.way === way);
  if (!v) return "not tried";
  if (!v.ok) return "**FAILED**";
  return `${v.sale ? link(`sale ${v.sale}`, `${r.site}/sale/${v.sale}`) : "ok"}, ${v.seconds.toFixed(0)}s`;
}
/** Every transaction of a run, by step. */
function details(r: Run): string {
  const out: string[] = [];
  if (r.robot) out.push(`- **FAILED:** ${safe(r.robot)}`);
  for (const v of r.visits) {
    out.push(`- **${v.way}**${v.ok ? "" : `: **FAILED**, ${safe(v.error)}`}`);
    for (const s of v.steps) out.push(`  - ${s.link ? link(safe(s.what), s.link) : safe(s.what)}, ${(s.ms / 1000).toFixed(1)}s`);
  }
  for (const c of r.checks) out.push(`- ${c.what}: ${c.ok ? "yes" : `**NO**, ${safe(c.said)}`}`);
  return out.join("\n");
}

/** The page. Newest first. Failures are counted and shown like everything else. */
export function page(runs: Run[]): string {
  const newest = [...runs].reverse();
  const failed = newest.filter((r) => !good(r));
  const rows = WAYS.map((way) => {
    const tried = runs.flatMap((r) => r.visits.filter((v) => v.way === way));
    const ok = tried.filter((v) => v.ok);
    const time = ok.length ? `${median(ok.map((v) => v.seconds)).toFixed(0)}s, slowest ${Math.max(...ok.map((v) => v.seconds)).toFixed(0)}s` : "none yet";
    return `| ${way} | ${tried.length} | ${ok.length} | ${tried.length - ok.length} | ${time} |`;
  });
  return `# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pools in one press, and has the fund behind the main one pay 100%, 80% and
60% of what it said. It sells to the pool that pays 60% as well. It also puts money in both of these pools and takes it
out. And it opens a pool for a fund of its own, sends the link to another browser, which sells
there, and makes the fund pay 80%.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**${runs.length} ${runs.length === 1 ? "visit" : "visits"}, ${runs.length - failed.length} without any fault, ${failed.length} with one.** First ${when(runs[0]!.at)}, last ${when(runs.at(-1)!.at)} UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
${rows.join("\n")}

## Every fault

${failed.length ? failed.map((r) => `### ${when(r.at)} UTC\n\n${details(r)}\n\n${r.job ? link("the job's log", r.job) : ""}`).join("\n\n") : "None so far."}

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
${newest
  .slice(0, 60)
  .map((r) => `| ${when(r.at)} | ${WAYS.map((w) => cell(r, w)).join(" | ")} | ${r.robot ? "**robot stopped**" : r.checks.every((c) => c.ok) ? "ok" : "**FAILED**"} | ${r.job ? link("log", r.job) : ""} |`)
  .join("\n")}

## The transactions of the last visit

${details(newest[0]!)}

All visits, with every transaction: [visits.json](visits.json). The robot: \`scripts/visit.ts\`.
`;
}

/** The visit in the file, or a record that the robot did not get that far. */
export function read(file: string, now: string): Run {
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as Run;
    if (Array.isArray(r.visits) && Array.isArray(r.checks) && typeof r.at === "string") return r;
  } catch {
    // Said below.
  }
  return { at: now, site: "", visits: [], checks: [], robot: "The robot stopped before it could write down a visit. Its log says why." };
}

function main(file: string, dir: string, job: string): void {
  const all = join(dir, "visits.json");
  // A record that cannot be read stops the job here, so it is never replaced by an empty one.
  const runs = existsSync(all) ? (JSON.parse(readFileSync(all, "utf8")) as Run[]) : [];
  const run = { ...read(file, new Date().toISOString()), job };
  runs.push(run);
  writeFileSync(all, `[\n${runs.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  writeFileSync(join(dir, "README.md"), page(runs));
  // The record is not a website: Vercel must not build it.
  writeFileSync(join(dir, "vercel.json"), `${JSON.stringify({ git: { deploymentEnabled: false } })}\n`);
  console.log(`${runs.length} visits on record. This one: ${good(run) ? "no fault" : "FAULT"}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, dir, job] = process.argv.slice(2);
  if (!file || !dir) throw new Error("Run: node scripts/record.ts <visit.json> <folder> <link>");
  main(file, dir, job ?? "");
}
