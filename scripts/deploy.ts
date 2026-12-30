// Deploys the demo contracts ONCE, with the issuer key from .env, and records
// their public addresses in deployment.json for the app. Visitors share these
// contracts; each visitor gets their own sale.
//
// It deploys the files CI built on Linux from the commit you are on, never this
// computer's build, so anyone can match the live contracts to the source.
//
// Run, once CI has passed on GitHub: npm run deploy   (add -- --force to replace)
// With --from-ledger it copies the same files from testnet instead: see scripts/demo-own.ts.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Keypair } from "@stellar/stellar-sdk";
import { addQuarterlyFund, deployContracts, deployWasm, type Deployment } from "../lib/deploy";
import { ledgerBuild, linuxBuild } from "../lib/linux-build";
import { BIDS, CASH_CODE } from "../lib/demo";
import { addLowerPool, addPool, addStuckPool } from "../lib/pool-setup";
import { POOL_SIZE, buyerKey, issuerKey, poolKey, upkeepKey } from "../lib/keys";
import { Asset, Operation, addr, friendbotFor, send } from "../lib/stellar";

const OUT = "deployment.json";
const build = async (): Promise<string> => (process.argv.includes("--from-ledger") ? ledgerBuild() : linuxBuild());

const save = (d: Deployment): void => writeFileSync(OUT, `${JSON.stringify(d, null, 2)}\n`);

/** A second desk that is never approved, for the "list a fake fund" attack. */
async function addFakeFund(issuer: Keypair, d: Deployment): Promise<Deployment> {
  const args = [addr(issuer.publicKey()), addr(d.shares), addr(d.cash)];
  const fakeFund = await deployWasm(issuer, "fund", args, await build());
  save({ ...d, fakeFund });
  return { ...d, fakeFund };
}

/** The fund that lets out a few shares each quarter. */
async function addQuarterly(issuer: Keypair, d: Deployment): Promise<Deployment> {
  const quarterlyFund = await addQuarterlyFund(issuer, d, await build());
  save({ ...d, quarterlyFund });
  console.log(`Added the quarterly test fund: ${quarterlyFund}`);
  return { ...d, quarterlyFund };
}

/** The lenders' pools, and their funds, which pay in Blend's test USDC. */
async function addLenders(issuer: Keypair, d: Deployment): Promise<void> {
  if (!d.pool) {
    console.log("Now the 96% pool, about a minute…");
    d = await addPool(issuer, d, await build());
    save(d);
    console.log(`Added the steady pool: ${d.pool}`);
  }
  if (!d.stuckPool) {
    console.log("Now the 70% pool, about a minute…");
    d = await addStuckPool(issuer, d, await build());
    save(d);
    console.log(`Added the discount pool: ${d.stuckPool}`);
  }
  if (!d.pool60) {
    console.log("Now the 60% pool, about half a minute…");
    d = await addLowerPool(issuer, d, await build());
    save(d);
    console.log(`Added the pool that pays 60%: ${d.pool60}`);
  }
}

async function main(): Promise<void> {
  if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");
  const issuer = issuerKey();

  // The issuer, our two test buyers, and the accounts that create visitors.
  const buyers = [buyerKey(1), buyerKey(2)];
  const pool = Array.from({ length: POOL_SIZE }, (_, i) => poolKey(i));
  const fund = async (keys: Keypair[]): Promise<void> => {
    for (let i = 0; i < keys.length; i += 10) {
      await Promise.all(keys.slice(i, i + 10).map((k) => friendbotFor(k.publicKey())));
    }
  };

  const old = JSON.parse(readFileSync(OUT, "utf8")) as Deployment;
  if (old.stub && !process.argv.includes("--force")) {
    await fund([...pool, upkeepKey()]);
    if (old.issuer !== issuer.publicKey()) throw new Error(`the key in .env is not the issuer in ${OUT}`);
    const now = old.fakeFund ? old : await addFakeFund(issuer, old);
    const next = now.quarterlyFund ? now : await addQuarterly(issuer, now);
    await addLenders(issuer, next);
    console.log(`${OUT} already has a deployment; it was kept, and all setup accounts exist.`);
    console.log('Add "-- --force" to deploy new contracts.');
    return;
  }
  console.log("Reading the contracts' code…");
  const files = await build(); // first, so that nothing is sent if it is refused
  await fund([issuer, upkeepKey(), ...buyers, ...pool]);
  console.log("Deploying Stub, the test assets and the first fund, about two minutes…");
  const d = await deployContracts(issuer, files);
  const cash = new Asset(CASH_CODE, issuer.publicKey());
  // Enough test money for a thousand runs each.
  const ops = buyers.flatMap((b, i) => {
    const source = b.publicKey();
    const amount = ((BIDS[i]! * 1000n) / 10_000_000n).toString();
    return [
      Operation.changeTrust({ asset: cash, source }),
      Operation.setTrustLineFlags({ trustor: source, asset: cash, flags: { authorized: true } }),
      Operation.payment({ destination: source, asset: cash, amount }),
    ];
  });
  await send(issuer, ops, { soroban: false, signers: [issuer, ...buyers] });
  await addLenders(issuer, await addQuarterly(issuer, await addFakeFund(issuer, d)));
  console.log(`Wrote ${OUT}:`, d);
}

main().catch((e: unknown) => {
  console.error("Deploy failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
