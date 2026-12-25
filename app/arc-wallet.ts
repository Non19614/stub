// A visitor's own wallet on Arc, such as MetaMask. Loaded only by those who choose it.
// We never see its key: it asks its owner, and sends.

import { createPublicClient, createWalletClient, custom, fallback, http, type EIP1193Provider, type Hash } from "viem";
import { arcTestnet } from "viem/chains";
import { ARC_ABI, burnArgs } from "../lib/arc-burn";
import { ARC_MESSENGER, ARC_USDC } from "../lib/cctp";
import { ARC_BID } from "../lib/money";

const injected = (): EIP1193Provider | undefined => (window as { ethereum?: EIP1193Provider }).ethereum;
const AMOUNT = ARC_BID / 10n;
/** Arc's own fees are paid in USDC too. */
const SPARE = 20_000n;
const reader = createPublicClient({
  chain: arcTestnet,
  transport: fallback(arcTestnet.rpcUrls.default.http.map((u) => http(u, { timeout: 10_000 }))),
});

/** The wallet's own words are long, and "no" is an answer, not a fault. */
async function said<T>(ask: () => Promise<T>): Promise<T> {
  try {
    return await ask();
  } catch (e) {
    for (let x = e as { code?: number; name?: string; cause?: unknown } | undefined; x; x = x.cause as typeof x) {
      if (x.code === 4001 || x.name === "UserRejectedRequestError") {
        throw new Error("You said no in your wallet. Nothing was sent.");
      }
    }
    throw e;
  }
}

/** Connect, and move the wallet to Arc's test network. Gives its address. */
export async function connect(): Promise<Hash> {
  const provider = injected();
  if (!provider) throw new Error("There is no wallet in this browser. MetaMask is one that works.");
  const w = createWalletClient({ chain: arcTestnet, transport: custom(provider) });
  const [who] = await said(() => w.requestAddresses());
  if (!who) throw new Error("Your wallet did not share an address.");
  if ((await w.getChainId()) !== arcTestnet.id) {
    // Adding a network the wallet does not know also moves to it, but not in every wallet.
    await said(() =>
      w.switchChain({ id: arcTestnet.id }).catch(async (e: unknown) => {
        if (/reject|denied/i.test(String(e))) throw e;
        await w.addChain({ chain: arcTestnet });
        await w.switchChain({ id: arcTestnet.id });
      }),
    );
  }
  const has = await reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "balanceOf", args: [who] });
  if (has < AMOUNT + SPARE) {
    throw new Error("This wallet needs 0.10 test USDC on Arc. It is free at faucet.circle.com.");
  }
  return who;
}

const client = (who: Hash) =>
  createWalletClient({ account: who, chain: arcTestnet, transport: custom(injected()!) });
async function done(hash: Hash): Promise<Hash> {
  const r = await reader.waitForTransactionReceipt({ hash, timeout: 60_000 });
  if (r.status !== "success") throw new Refused();
  return hash;
}
/** The network said no, so the money never left. */
export class Refused extends Error {
  constructor() {
    super("Arc refused it. Your USDC did not leave.");
  }
}

/** Let Circle's bridge take this one amount, and no more. */
export async function allow(who: Hash): Promise<string> {
  const args = [who, ARC_MESSENGER] as const;
  const may = await reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "allowance", args });
  if (may >= AMOUNT) return "";
  return done(
    await said(() =>
      client(who).writeContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "approve", args: [ARC_MESSENGER, AMOUNT] }),
    ),
  );
}

/** Send it to `to` on Stellar. `keep` gets the transaction the moment it exists. */
export async function send(who: Hash, to: string, keep: (hash: string) => void): Promise<string> {
  const hash = await said(() =>
    client(who).writeContract({ address: ARC_MESSENGER, abi: ARC_ABI, functionName: "depositForBurnWithHook", args: burnArgs(AMOUNT, to) }),
  );
  keep(hash);
  return done(hash);
}
/** Wait for one that was sent before, perhaps in an earlier visit. */
export const wait = (hash: string): Promise<string> => done(hash as Hash);
