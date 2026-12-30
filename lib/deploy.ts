// Deploys the contracts and the test assets. Node only (reads the built wasm).
// The assets behave like regulated ones: approval required, can be frozen, can
// be clawed back. Everything the issuer does here is a testnet stand-in.

import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { allowCall, approvalCall } from "./calls";
import { CASH_CODE, SHARE_CODE, UNIT } from "./demo";
import { quarterlyRules } from "./quarterly";
import {
  Address,
  Asset,
  Keypair,
  Operation,
  addr,
  balance,
  boolVal,
  i128,
  nativeToScVal,
  send,
  sendCall,
  xdr,
  NETWORK,
} from "./stellar";

const FLAG_REQUIRED = 1;
const FLAG_REVOCABLE = 2;
const FLAG_CLAWBACK = 8;

/** Public addresses only. */
export interface Deployment {
  issuer: string;
  shares: string;
  cash: string;
  fund: string;
  stub: string;
  /** The second contract: see lib/m2.ts. */
  m2?: boolean;
  /** Never approved. Only the demo deployment has one. */
  fakeFund?: string;
  /** A second test fund, which pays in Circle's testnet USDC: see scripts/usdc.ts. */
  usdcFund?: string;
  /** A third test fund, which lets out a few shares each quarter: contracts/quarterly. */
  quarterlyFund?: string;
  /** The lenders' pool, and the quarterly fund whose shares it buys: contracts/pool. */
  pool?: string;
  poolFund?: string;
  /** The pool that buys at a discount, and the stated-value fund whose shares it buys: contracts/discount. */
  stuckPool?: string;
  stuckFund?: string;
  /** The same contract and the same fund, but this pool pays 60%, which suits lenders better. */
  pool60?: string;
}

/**
 * This computer's own build, or the folder in CONTRACTS_DIR. The live tests use
 * it; the demo never does.
 */
const LOCAL =
  process.env.CONTRACTS_DIR ??
  fileURLToPath(new URL("../contracts/target/wasm32v1-none/release", import.meta.url));

type Name = "sale" | "fund" | "quarterly" | "holder" | "pool" | "stated" | "discount";

/** Puts the code on the ledger and returns its hash. */
async function uploadWasm(issuer: Keypair, name: Name, dir: string): Promise<Buffer> {
  const wasm = readFileSync(join(dir, `${name}.wasm`));
  await send(issuer, Operation.uploadContractWasm({ wasm }), { room: true });
  return createHash("sha256").update(wasm).digest();
}

export async function deployWasm(
  issuer: Keypair,
  name: Name,
  constructorArgs: xdr.ScVal[],
  dir = LOCAL,
): Promise<string> {
  const wasmHash = await uploadWasm(issuer, name, dir);
  const res = await send(
    issuer,
    Operation.createCustomContract({
      address: new Address(issuer.publicKey()),
      wasmHash,
      salt: randomBytes(32),
      constructorArgs,
    }),
  );
  return res.value as string;
}

/** The asset's contract, created the first time only. */
async function assetContract(issuer: Keypair, asset: Asset): Promise<string> {
  const id = asset.contractId(NETWORK);
  const exists = await balance(id, issuer.publicKey()).then(
    () => true,
    () => false,
  );
  if (!exists) await send(issuer, Operation.createStellarAssetContract({ asset }));
  return id;
}

/**
 * The fund that lets out a few shares each quarter. Nobody runs it: the rules are set
 * here, once, and the clock does the rest. Safe to run again after a failure half-way.
 */
export async function addQuarterlyFund(issuer: Keypair, d: Deployment, dir = LOCAL): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const rules = quarterlyRules(d.shares, d.cash, now);
  const fund = await deployWasm(issuer, "quarterly", [rules], dir);
  for (const token of [d.shares, d.cash]) await sendCall(issuer, allowCall(token, fund, true));
  // Enough for 10,000 sales. It gives nobody more than their shares are worth.
  await sendCall(issuer, { contract: d.cash, fn: "mint", args: [addr(fund), i128(1_000_000n * UNIT)] });
  await sendCall(issuer, approvalCall(d.stub, "approve", fund, d.shares, d.cash));
  return fund;
}

/** `issuer` must already be funded. Runs one transaction at a time. */
export async function deployContracts(issuer: Keypair, dir = LOCAL): Promise<Deployment> {
  await send(
    issuer,
    Operation.setOptions({ setFlags: (FLAG_REQUIRED | FLAG_REVOCABLE | FLAG_CLAWBACK) }),
    { soroban: false },
  );
  const me = issuer.publicKey();
  const shares = await assetContract(issuer, new Asset(SHARE_CODE, me));
  const cash = await assetContract(issuer, new Asset(CASH_CODE, me));
  const fund = await deployWasm(issuer, "fund", [addr(me), addr(shares), addr(cash)], dir);
  // Stub makes one holding contract per sale, always from exactly this code.
  const code = nativeToScVal(await uploadWasm(issuer, "holder", dir), { type: "bytes" });
  // The issuer is the admin of the approved-fund list.
  const stub = await deployWasm(issuer, "sale", [addr(me), code], dir);

  // The issuer has to approve each contract before it may hold these assets.
  for (const token of [shares, cash]) {
    for (const who of [fund, stub]) {
      const args = [addr(who), boolVal(true)];
      await sendCall(issuer, { contract: token, fn: "set_authorized", args });
    }
  }
  // 1,000,000 TUSD so the test fund can pay.
  const args = [addr(fund), i128(1_000_000n * 10_000_000n)];
  await sendCall(issuer, { contract: cash, fn: "mint", args });
  await sendCall(issuer, approvalCall(stub, "approve", fund, shares, cash));
  return { issuer: me, shares, cash, fund, stub, m2: true };
}
