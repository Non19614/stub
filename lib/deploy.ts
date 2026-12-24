// Deploys the contracts and the test assets. Node only (reads the built wasm).
// The assets behave like regulated ones: approval required, can be frozen, can
// be clawed back. Everything the issuer does here is a testnet stand-in.

import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { approvalCall } from "./calls";
import { CASH_CODE, SHARE_CODE } from "./demo";
import {
  Address,
  Asset,
  Keypair,
  Operation,
  addr,
  balance,
  boolVal,
  i128,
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
  /** Never approved. Only the demo deployment has one. */
  fakeFund?: string;
}

export async function deployWasm(
  issuer: Keypair,
  name: "sale" | "fund",
  constructorArgs: xdr.ScVal[],
): Promise<string> {
  const path = `../contracts/target/wasm32v1-none/release/${name}.wasm`;
  const wasm = readFileSync(fileURLToPath(new URL(path, import.meta.url)));
  await send(issuer, Operation.uploadContractWasm({ wasm }));
  const res = await send(
    issuer,
    Operation.createCustomContract({
      address: new Address(issuer.publicKey()),
      wasmHash: createHash("sha256").update(wasm).digest(),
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

/** `issuer` must already be funded. Runs one transaction at a time. */
export async function deployContracts(issuer: Keypair): Promise<Deployment> {
  await send(
    issuer,
    Operation.setOptions({ setFlags: (FLAG_REQUIRED | FLAG_REVOCABLE | FLAG_CLAWBACK) as number }),
    { soroban: false },
  );
  const me = issuer.publicKey();
  const shares = await assetContract(issuer, new Asset(SHARE_CODE, me));
  const cash = await assetContract(issuer, new Asset(CASH_CODE, me));
  const fund = await deployWasm(issuer, "fund", [addr(me), addr(shares), addr(cash)]);
  // The issuer is the admin of the approved-fund list.
  const stub = await deployWasm(issuer, "sale", [addr(me)]);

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
  return { issuer: me, shares, cash, fund, stub };
}
