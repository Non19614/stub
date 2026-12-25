// Node only. Our own test buyer on Arc, Circle's testnet: a real account on another
// chain, with real testnet USDC. Its key is worked out from the issuer secret, like
// every other test account of ours, so nothing new has to be stored.

import { createPublicClient, createWalletClient, fallback, http, maxUint256, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { arcTestnet } from "viem/chains";
import { ARC_DOMAIN, ARC_MESSENGER, ARC_USDC, CIRCLE, FORWARDER_32, STELLAR_DOMAIN, hookFor } from "./cctp";
import { arcSecret } from "./keys";
import { sleep } from "./stellar";

const ABI = parseAbi([
  "function approve(address,uint256) returns (bool)",
  "function allowance(address,address) view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function depositForBurnWithHook(uint256,uint32,bytes32,address,bytes32,uint256,uint32,bytes)",
]);
const transport = fallback(arcTestnet.rpcUrls.default.http.map((url) => http(url, { timeout: 10_000 })));
const reader = createPublicClient({ chain: arcTestnet, transport });
const buyer = () => privateKeyToAccount(arcSecret());
const wallet = () => createWalletClient({ account: buyer(), chain: arcTestnet, transport });

export const arcAddress = (): string => buyer().address;
/** In USDC's 6 decimals. Arc's own fees come out of it too. */
export const arcBalance = (): Promise<bigint> =>
  reader.readContract({ address: ARC_USDC, abi: ABI, functionName: "balanceOf", args: [buyer().address] });

/** Circle's contract may take our test buyer's USDC. Needed once. */
export async function allowBridge(): Promise<string> {
  const args = [buyer().address, ARC_MESSENGER] as const;
  const has = await reader.readContract({ address: ARC_USDC, abi: ABI, functionName: "allowance", args });
  if (has > maxUint256 / 2n) return "";
  const hash = await wallet().writeContract({ address: ARC_USDC, abi: ABI, functionName: "approve", args: [ARC_MESSENGER, maxUint256] });
  await reader.waitForTransactionReceipt({ hash });
  return hash;
}

/** Destroy USDC on Arc so that `to` gets it on Stellar. */
export async function burn(amount: bigint, to: string): Promise<string> {
  const args = [amount, STELLAR_DOMAIN, FORWARDER_32, ARC_USDC, FORWARDER_32, 0n, 1000, hookFor(to)] as const;
  for (let i = 0; ; i++) {
    try {
      const hash = await wallet().writeContract({ address: ARC_MESSENGER, abi: ABI, functionName: "depositForBurnWithHook", args });
      const r = await reader.waitForTransactionReceipt({ hash, timeout: 30_000 });
      if (r.status !== "success") throw new Error(`refused on Arc: ${hash}`);
      return hash;
    } catch (e) {
      // Two visitors at once can pick the same number for this account. The later one
      // was not accepted, so nothing was sent and it is safe to send again.
      const clash = /nonce|underpriced|already known/i.test(e instanceof Error ? e.message : "");
      if (!clash || i >= 5) throw e;
      await sleep(500 + Math.random() * 1500);
    }
  }
}

export interface Attested {
  message: string;
  attestation: string;
}
/** Wait until Circle has signed that a transaction on Arc destroyed the USDC. */
export async function attested(hash: string, ms = 40_000): Promise<Attested | null> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const r = await fetch(`${CIRCLE}/v2/messages/${ARC_DOMAIN}?transactionHash=${hash}`, { signal: AbortSignal.timeout(10_000) }).catch(() => null);
    const body = r?.ok ? ((await r.json()) as { messages?: (Attested & { status: string })[] }) : null;
    const m = body?.messages?.[0];
    if (m?.status === "complete" && m.attestation.startsWith("0x")) return { message: m.message, attestation: m.attestation };
    await sleep(1000);
  }
  return null;
}
