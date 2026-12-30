// Your own private copy of the demo, on testnet, with contracts and an issuer of its own:
//
//   npm run demo:own
//
// `npm run demo` is quicker: it uses the contracts that are live already.
//
// It makes a throwaway test issuer in .env, puts a copy of the live demo's contracts on
// testnet, builds the site and starts it. The second time it only builds and starts.
// It needs no Rust, no GitHub login and no key of yours. USDC from Arc is left out,
// because that needs test USDC from a faucet: see scripts/usdc.ts.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import type { Deployment } from "../lib/deploy";
import { issuerKey } from "../lib/keys";

function run(what: string, ...args: string[]): void {
  console.log(`\n${what}`);
  const r = spawnSync("npm", ["run", "-s", ...args], { stdio: "inherit" });
  if (r.status !== 0) {
    console.error(`FAILED: ${what}`);
    process.exit(1);
  }
}

if (existsSync(".env")) process.loadEnvFile(".env");
if (!process.env.ISSUER_SECRET) {
  run("1 of 3: a throwaway test issuer", "key:issuer");
  process.loadEnvFile(".env");
}
const { issuer } = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
if (issuer !== issuerKey().publicKey()) {
  run("2 of 3: your own copy of the contracts on testnet, about five minutes. Each line below is one part of it", "deploy", "--", "--force", "--from-ledger");
  console.log('deployment.json now names your copy. "git checkout deployment.json" brings the live one back.');
}
run("3 of 3: the site", "build");
console.log("\nOpen http://localhost:3000");
run("Running. Press Ctrl+C to stop.", "start");
