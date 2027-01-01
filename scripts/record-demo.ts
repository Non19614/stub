// Adds one run of `npm run demo` to the record on the branch "proof": demo.json, a page to read and
// the badge in the README. It uses no packages, because this is the only part of the job that may
// write to GitHub.
//
// Run: node scripts/record-demo.ts <result.json> <folder of the record> <link to the job>

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export interface DemoRun {
  at: string;
  ok: boolean;
  seconds: number;
  checks: { what: string; hash: string }[];
  error: string;
  job?: string;
}
/** How many checks a whole run has. Fewer is a failure, whatever the run said about itself. */
export const WHOLE = 9;
export const good = (r: DemoRun): boolean => r.ok && r.checks.length === WHOLE;

const safe = (s: string): string => s.replace(/[\r\n]+/g, " ").replace(/[\\`*_{}[\]<>()#|!~$@]/g, "\\$&").slice(0, 300);
const when = (at: string): string => `${at.slice(0, 10)} ${at.slice(11, 16)}`;
const log = (r: DemoRun): string => (r.job && /^https:\/\/[\w./-]+$/.test(r.job) ? `[log](${r.job})` : "");

/** What shields.io draws. It says when, so an old result cannot pass for a new one. */
export function badge(runs: DemoRun[]): object {
  const r = runs.at(-1)!;
  return { schemaVersion: 1, label: "demo on testnet", message: `${good(r) ? `${r.checks.length} checks passed` : "FAILED"}, ${when(r.at)} UTC`, color: good(r) ? "brightgreen" : "red" };
}

export function page(runs: DemoRun[]): string {
  const ok = runs.filter(good).length;
  const last = runs.at(-1)!;
  return `# The demo, run by GitHub against the live contracts

About every six hours GitHub runs \`npm run demo\` with the live site and the live contracts on
Stellar testnet, and writes down how it went. A failed run is not tried again and not removed.

**${runs.length} ${runs.length === 1 ? "run" : "runs"}, ${ok} passed, ${runs.length - ok} failed.** First ${when(runs[0]!.at)}, last ${when(last.at)} UTC.

| UTC | Result | Time | Log |
|---|---|---|---|
${[...runs].reverse().slice(0, 100).map((r) => `| ${when(r.at)} | ${good(r) ? `${r.checks.length} checks passed` : `**FAILED** after ${r.checks.length} checks: ${safe(r.error)}`} | ${r.seconds}s | ${log(r)} |`).join("\n")}

## The last run

${last.checks.map((c) => `- ${safe(c.what)}${/^[0-9a-f]{64}$/.test(c.hash) ? ` ([transaction](https://stellar.expert/explorer/testnet/tx/${c.hash}))` : ""}`).join("\n")}

Every run, with its transactions: [demo.json](demo.json).
`;
}

/** The run in the file, or a record that the job did not get that far. */
export function read(file: string, now: string): DemoRun {
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as DemoRun;
    if (Array.isArray(r.checks) && typeof r.at === "string" && typeof r.ok === "boolean") return r;
  } catch {
    // written down below
  }
  return { at: now, ok: false, seconds: 0, checks: [], error: "the job stopped before the demo could say anything" };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [file, folder, job] = process.argv.slice(2) as [string, string, string];
  const kept = join(folder, "demo.json");
  const runs = existsSync(kept) ? (JSON.parse(readFileSync(kept, "utf8")) as DemoRun[]) : [];
  runs.push({ ...read(file, new Date().toISOString()), job });
  writeFileSync(kept, `[\n${runs.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  writeFileSync(join(folder, "demo-badge.json"), `${JSON.stringify(badge(runs))}\n`);
  writeFileSync(join(folder, "DEMO.md"), page(runs));
}
