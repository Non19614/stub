// Stub's contracts on Stellar Registry, the on-chain list of published contract code.
// Node only. The names live in the registry's open channel, "unverified", which anyone
// may publish to. A name in the managed root registry needs its manager's approval.
//
// Publish with: npm run registry. Check with: npm run check:live.

import type { Deployment } from "./deploy";
import { nativeToScVal, view, xdr } from "./stellar";

/** Stellar Registry's root contract on testnet, as the registry's own CLI works it out. */
export const ROOT = "CAAXJETKPYAATU4HVVQUTE2FFBULNFGZNEOC3MS635U5K3GZLAY2HI4M";
/** The open channel. Names below are published there, as "unverified/<name>". */
export const CHANNEL = "unverified";
/** Every name gets this version. A changed contract needs a higher one. */
export const VERSION = "0.1.0";

/** The code: one registry name for each file in contracts/linux.sha256. */
export const CODE: Record<string, string> = {
  "sale.wasm": "stub-sale",
  "holder.wasm": "stub-holder",
  "discount.wasm": "stub-discount",
  "pool.wasm": "stub-pool",
  "fund.wasm": "stub-test-fund",
  "quarterly.wasm": "stub-test-quarterly",
  "stated.wasm": "stub-test-stated",
};

/** The live contracts that get a name of their own, and the file each one runs. */
export function instances(d: Deployment): { name: string; id: string; file: string }[] {
  const all = [
    { name: "stub", id: d.stub, file: "sale.wasm" },
    { name: "stub-pool-70", id: d.stuckPool, file: "discount.wasm" },
    { name: "stub-pool-60", id: d.pool60, file: "discount.wasm" },
    { name: "stub-pool-96", id: d.pool, file: "pool.wasm" },
  ];
  return all.filter((x): x is { name: string; id: string; file: string } => Boolean(x.id));
}

export const str = (s: string): xdr.ScVal => nativeToScVal(s, { type: "string" });
const none = (): xdr.ScVal => xdr.ScVal.scvVoid();

/** The channel's own contract, as the root registry names it. */
export async function channel(): Promise<string> {
  return String(await view(ROOT, "fetch_contract_id", str(CHANNEL)));
}

/** The hash published under `name`, in hex, or undefined if nothing is. */
export async function publishedHash(chan: string, name: string): Promise<string | undefined> {
  try {
    const raw = await view(chan, "fetch_hash", str(name), none());
    return Buffer.from(raw as Uint8Array).toString("hex");
  } catch {
    return undefined;
  }
}

/** The contract registered under `name`, or undefined if none is. */
export async function registeredId(chan: string, name: string): Promise<string | undefined> {
  try {
    return String(await view(chan, "fetch_contract_id", str(name)));
  } catch {
    return undefined;
  }
}
