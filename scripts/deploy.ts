// Deploys the demo contracts ONCE, with the issuer key from .env, and records
// their public addresses in deployment.json for the app. Visitors share these
// contracts; each visitor gets their own sale.
//
// Run: npm run contracts:build && npm run deploy   (add -- --force to replace)

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Keypair } from "@stellar/stellar-sdk";
import { deployContracts, type Deployment } from "../lib/deploy";
import { friendbotFor } from "../lib/stellar";

const OUT = "deployment.json";

async function main(): Promise<void> {
  if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");
  const secret = process.env.ISSUER_SECRET;
  if (!secret) throw new Error("ISSUER_SECRET is not set. Run: npm run key:issuer");
  const issuer = Keypair.fromSecret(secret);

  const old = JSON.parse(readFileSync(OUT, "utf8")) as Deployment;
  if (old.stub && !process.argv.includes("--force")) {
    throw new Error(`${OUT} already has a deployment. Add "-- --force" to replace it.`);
  }
  await friendbotFor(issuer.publicKey());
  console.log("Deploying to Stellar testnet…");
  const d = await deployContracts(issuer);
  writeFileSync(OUT, `${JSON.stringify(d, null, 2)}\n`);
  console.log(`Wrote ${OUT}:`, d);
}

main().catch((e: unknown) => {
  console.error("Deploy failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
