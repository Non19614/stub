// The passkey wallet: which contract it is, and what our server will pay for. Checks
// only, no network and no secrets, so tests/unit can try to get past them.

import { Address, StrKey, hash, scValToNative, xdr } from "@stellar/stellar-sdk";
import { NETWORK } from "./stellar";
import type { Signed } from "./request";

/** OpenZeppelin's smart account (stellar-accounts 0.8.0), as uploaded on testnet. */
export const WALLET_CODE = "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
/** The contract that checks a passkey's signature. */
export const PASSKEY_CHECKER = "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F";

/** Calls a visitor's wallet may ask us to pay for, all on the Stub contract. */
const PAID = new Set([
  "list",
  "bid",
  "accept",
  "cancel",
  "settle",
  "settle_by_seller",
  "offer",
  "take",
]);
/** These need nobody's permission. The last two only ever pay the person it belongs to. */
const OPEN = new Set(["mark_payable", "mark_closed", "withdraw", "return_shares"]);

/** The same two kinds, on the lenders' pools: contracts/pool and contracts/discount. */
const POOL_PAID = new Set(["sell_now", "deposit", "leave"]);
const POOL_OPEN = new Set(["collect"]);

export class NotPaidFor extends Error {}
const no = (why: string): never => {
  throw new NotPaidFor(why);
};

function read(s: unknown): { func: xdr.HostFunction; auth: xdr.SorobanAuthorizationEntry[] } {
  const { func, auth } = (s ?? {}) as Partial<Signed>;
  const fits = typeof func === "string" && Array.isArray(auth) && auth.length <= 2;
  if (!fits || !auth.every((a) => typeof a === "string") || func.length + auth.join("").length > 24_000) {
    return no("not a call");
  }
  try {
    return {
      func: xdr.HostFunction.fromXdr(func, "base64"),
      auth: auth.map((a) => xdr.SorobanAuthorizationEntry.fromXdr(a, "base64")),
    };
  } catch {
    return no("not a call");
  }
}

/**
 * Who gave this permission. An entry can also say "whoever sends the transaction",
 * which here would be our own account, so only entries that name an address pass.
 */
function giver(e: xdr.SorobanAuthorizationEntry): string {
  const c = e.credentials;
  if (c.type === "sorobanCredentialsAddress") return Address.fromScAddress(c.address.address).toString();
  if (c.type === "sorobanCredentialsAddressV2") return Address.fromScAddress(c.addressV2.address).toString();
  return no("no address in the permission");
}

/** The address of the wallet that this call makes. Refuses anything but our wallet's code. */
export function newWallet(s: unknown): { address: string; func: xdr.HostFunction; auth: xdr.SorobanAuthorizationEntry[] } {
  const { func, auth } = read(s);
  if (func.type !== "hostFunctionTypeCreateContractV2") return no("does not make a wallet");
  const make = func.createContractV2;
  const code = make.executable;
  if (code.type !== "contractExecutableWasm" || Buffer.from(code.wasmHash.toXdr("raw") as never).toString("hex") !== WALLET_CODE) {
    return no("another contract's code");
  }
  if (make.contractIdPreimage.type !== "contractIdPreimageFromAddress") return no("not a wallet's address");
  // One signer, a passkey checked by the known checker, and no extra rules to run.
  const [signers, rules] = make.constructorArgs.map((a) => scValToNative(a) as unknown);
  const one = Array.isArray(signers) && signers.length === 1 ? (signers[0] as unknown[]) : [];
  if (make.constructorArgs.length !== 2 || one[0] !== "External" || one[1] !== PASSKEY_CHECKER) {
    return no("not a single passkey");
  }
  if (!rules || typeof rules !== "object" || Object.keys(rules).length > 0) return no("extra rules");
  auth.forEach(giver);
  const id = hash(
    xdr.HashIdPreimage.envelopeTypeContractId(
      new xdr.HashIdPreimageContractId({
        networkId: hash(new TextEncoder().encode(NETWORK)),
        contractIdPreimage: make.contractIdPreimage,
      }),
    ).toXdr("raw"),
  );
  return { address: StrKey.encodeContract(id), func, auth };
}

/** A call on Stub, or on the pool, that `wallet` itself has signed. Refuses anything else. */
export function paidCall(s: unknown, stub: string, wallet: string, pools: readonly string[] = []): { fn: string; onPool: boolean; func: xdr.HostFunction; auth: xdr.SorobanAuthorizationEntry[] } {
  const { func, auth } = read(s);
  if (func.type !== "hostFunctionTypeInvokeContract") return no("not a call");
  const call = func.invokeContract;
  const to = Address.fromScAddress(call.contractAddress).toString();
  const onPool = pools.includes(to);
  if (to !== stub && !onPool) return no("not the Stub contract");
  const [open, paid] = onPool ? [POOL_OPEN, POOL_PAID] : [OPEN, PAID];
  const fn = String(call.functionName);
  if (open.has(fn)) return auth.length === 0 ? { fn, onPool, func, auth } : no("needs no permission");
  if (!paid.has(fn)) return no("not a visitor's call");
  if (auth.length !== 1 || giver(auth[0]!) !== wallet) return no("not signed by this wallet");
  return { fn, onPool, func, auth };
}
