// Reads the code of the live contracts from testnet and compares its hash with
// contracts/linux.sha256, the build that CI makes from this source on Linux.
//
// Run: npm run check:live

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Deployment } from "../lib/deploy";
import { linuxHashes } from "../lib/linux-build";
import { server, view } from "../lib/stellar";

async function main(): Promise<void> {
  const live = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
  const want = linuxHashes();
  let bad = 0;
  if (live.m2) {
    // Not a contract of its own: the code Stub gives every sale's holder.
    const got = Buffer.from((await view(live.stub, "holder_code")) as Uint8Array).toString("hex");
    if (got !== want.get("holder.wasm")) bad++;
    console.log(`${got === want.get("holder.wasm") ? "ok    " : "FAILED"} holder.wasm, pinned in ${live.stub}\n       live   ${got}`);
  }
  for (const [file, id] of [
    ["sale.wasm", live.stub],
    ["fund.wasm", live.fund],
    ["fund.wasm", live.fakeFund],
    ["fund.wasm", live.usdcFund],
    ["quarterly.wasm", live.quarterlyFund],
    ["quarterly.wasm", live.poolFund],
    ["pool.wasm", live.pool],
    ["stated.wasm", live.stuckFund],
    ["discount.wasm", live.stuckPool],
    ["discount.wasm", live.pool60],
  ] as const) {
    if (!id) continue;
    const got = createHash("sha256").update(await server.getContractWasmByContractId(id)).digest("hex");
    const ok = got === want.get(file);
    if (!ok) bad++;
    console.log(`${ok ? "ok    " : "FAILED"} ${file} ${id}\n       live   ${got}\n       source ${want.get(file)}`);
  }
  console.log(bad ? `FAILED: ${bad} live contract(s) differ from the Linux build` : "PASS: live contracts match the source");
  process.exit(bad ? 1 : 0);
}

void main();
