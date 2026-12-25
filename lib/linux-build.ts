// The contract files that CI built on x86_64 Linux. The Rust compiler for that
// system orders some code differently from the ones for macOS and ARM Linux, so
// the same source gives a different (equally valid) file. The demo uses one build
// only: the one CI makes, whose hashes are in contracts/linux.sha256.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { server } from "./stellar";

const HASHES = "contracts/linux.sha256";

const out = (cmd: string, ...args: string[]): string =>
  execFileSync(cmd, args, { encoding: "utf8" }).trim();

/** The hash each file must have, by name: "sale.wasm", "fund.wasm", "holder.wasm". */
export function linuxHashes(): Map<string, string> {
  const lines = readFileSync(HASHES, "utf8").trim().split("\n");
  return new Map(lines.map((l) => l.split(/\s+/).reverse() as [string, string]));
}

/** Throws unless every file in `dir` has its expected hash. */
export function checkBuild(dir: string): void {
  for (const [name, want] of linuxHashes()) {
    const got = createHash("sha256").update(readFileSync(join(dir, name))).digest("hex");
    if (got !== want) throw new Error(`${name} is ${got}, but ${HASHES} says ${want}.`);
  }
}

/** The same files, read from testnet, where the demo's code already is. Needs no GitHub or Rust. */
export async function ledgerBuild(): Promise<string> {
  const dir = mkdtempSync(join(tmpdir(), "stub-contracts-"));
  for (const [name, hash] of linuxHashes()) {
    writeFileSync(join(dir, name), await server.getContractWasmByHash(hash, "hex"));
  }
  checkBuild(dir);
  return dir;
}

/** Downloads the build of the current commit and returns its folder. */
export function linuxBuild(): string {
  if (out("git", "status", "--porcelain", "contracts")) {
    throw new Error("contracts/ has changes that are not committed, so CI has not built them.");
  }
  const commit = out("git", "rev-parse", "HEAD");
  const find = ["--workflow", "ci.yml", "--status", "success", "--limit", "1"];
  const show = ["--json", "databaseId", "--jq", ".[].databaseId"];
  const run = out("gh", "run", "list", "--commit", commit, ...find, ...show);
  if (!run) throw new Error(`CI has not passed for commit ${commit.slice(0, 7)}. Push it and wait.`);
  const dir = mkdtempSync(join(tmpdir(), "stub-contracts-"));
  out("gh", "run", "download", run, "--name", "contracts-linux", "--dir", dir);
  checkBuild(dir);
  console.log(`Using the contracts CI built from ${commit.slice(0, 7)}, run ${run}.`);
  return dir;
}
