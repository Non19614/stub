// A visitor's own wallet on Arc, such as MetaMask. Loaded only by those who choose it.
// We never see its key: it asks its owner, and sends.

import { createPublicClient, createWalletClient, custom, encodeFunctionData, fallback, http, type EIP1193Provider, type Hash } from "viem";
import { arcTestnet } from "viem/chains";
import { ARC_ABI, burnArgs } from "../lib/arc-burn";
import { ARC_MESSENGER, ARC_USDC } from "../lib/cctp";
import { ARC_BID } from "../lib/money";

interface Announced {
  info: { rdns: string };
  provider: EIP1193Provider;
}
let chosen: EIP1193Provider | undefined;
/** MetaMask if it is here. With several wallets installed, any of them can be in `window.ethereum`. */
async function find(): Promise<EIP1193Provider | undefined> {
  const all: Announced[] = [];
  const hear = (e: Event): void => void all.push((e as CustomEvent<Announced>).detail);
  window.addEventListener("eip6963:announceProvider", hear);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  await new Promise((r) => setTimeout(r, 200));
  window.removeEventListener("eip6963:announceProvider", hear);
  const mask = all.find((a) => a.info.rdns === "io.metamask") ?? all.find((a) => a.info.rdns.startsWith("io.metamask"));
  return mask?.provider ?? (window as { ethereum?: EIP1193Provider }).ethereum ?? all[0]?.provider;
}
const AMOUNT = ARC_BID / 10n;
/** Arc's own fees are paid in USDC too. */
const SPARE = 20_000n;
const reader = createPublicClient({
  chain: arcTestnet,
  transport: fallback(arcTestnet.rpcUrls.default.http.map((u) => http(u, { timeout: 10_000 }))),
});

/** Words that are ours, or the wallet's own, and are shown as they are. */
class Told extends Error {
  override name = "Told";
}
type Link = { code?: number; name?: string; details?: string; shortMessage?: string; message?: string; cause?: unknown };
/** "No" is an answer, not a fault. Anything else is shown in the wallet's own words. */
async function said<T>(ask: () => Promise<T>): Promise<T> {
  try {
    return await ask();
  } catch (e) {
    const chain: Link[] = [];
    for (let x = e as Link | undefined; x && chain.length < 10; x = x.cause as Link | undefined) chain.push(x);
    const has = (code: number): boolean => chain.some((x) => x.code === code);
    if (has(4001) || chain.some((x) => x.name === "UserRejectedRequestError")) {
      throw new Told("You said no in your wallet. Nothing was sent.");
    }
    if (has(4100)) {
      throw new Told("Your wallet has not connected this site to that account. Connect it in the wallet, then try again.");
    }
    if (has(-32002)) throw new Told("Your wallet is still waiting for an earlier answer. Open it, answer, then try again.");
    const own = chain.map((x) => x.details).find(Boolean) ?? chain[0]?.shortMessage ?? chain[0]?.message ?? "no reason given";
    throw new Told(`Your wallet could not do it. It says: ${own.split("\n")[0]!.slice(0, 200)}`);
  }
}
/** Arc's own network, not the wallet. */
async function asked<T>(ask: () => Promise<T>): Promise<T> {
  return ask().catch(() => {
    throw new Told("Arc's network did not answer. Try again: nothing is sent twice.");
  });
}

/** Connect, and move the wallet to Arc's test network. Gives its address. */
export async function connect(): Promise<Hash> {
  chosen = await find();
  if (!chosen) throw new Told("There is no wallet in this browser. MetaMask is one that works.");
  const w = createWalletClient({ chain: arcTestnet, transport: custom(chosen) });
  const [who] = await said(() => w.requestAddresses());
  if (!who) throw new Told("Your wallet did not share an address.");
  await onArc();
  const has = await asked(() => reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "balanceOf", args: [who] }));
  if (has < AMOUNT + SPARE) {
    throw new Told(`Account ${who.slice(0, 6)}…${who.slice(-4)} needs 0.10 test USDC on Arc. It is free at faucet.circle.com.`);
  }
  return who;
}
/** Asked again before every transaction: a wallet can change network at any moment. */
async function onArc(): Promise<void> {
  const w = createWalletClient({ chain: arcTestnet, transport: custom(chosen!) });
  if ((await said(() => w.getChainId())) === arcTestnet.id) return;
  // Adding a network the wallet does not know also moves to it, but not in every wallet.
  await said(() =>
    w.switchChain({ id: arcTestnet.id }).catch(async (e: unknown) => {
      if (/reject|denied/i.test(String(e))) throw e;
      await w.addChain({ chain: arcTestnet });
      await w.switchChain({ id: arcTestnet.id });
    }),
  );
}
/** One transaction. We say how much gas it needs, because a wallet's own guess can fail. */
async function submit(who: Hash, to: Hash, data: Hash): Promise<Hash> {
  await onArc();
  const gas = await reader.estimateGas({ account: who, to, data }).then((g) => (g * 13n) / 10n, () => undefined);
  const w = createWalletClient({ account: who, chain: arcTestnet, transport: custom(chosen!) });
  return said(() => w.sendTransaction({ to, data, gas }));
}
async function done(hash: Hash): Promise<Hash> {
  const r = await asked(() => reader.waitForTransactionReceipt({ hash, timeout: 60_000 }));
  if (r.status !== "success") throw new Refused();
  return hash;
}
/** The network said no, so the money never left. */
export class Refused extends Told {
  constructor() {
    super("Arc refused it. Your USDC did not leave.");
  }
}

/** Let Circle's bridge take this one amount, and no more. */
export async function allow(who: Hash): Promise<string> {
  const args = [who, ARC_MESSENGER] as const;
  const may = await asked(() => reader.readContract({ address: ARC_USDC, abi: ARC_ABI, functionName: "allowance", args }));
  if (may >= AMOUNT) return "";
  return done(
    await submit(who, ARC_USDC, encodeFunctionData({ abi: ARC_ABI, functionName: "approve", args: [ARC_MESSENGER, AMOUNT] })),
  );
}

/** Send it to `to` on Stellar. `keep` gets the transaction the moment it exists. */
export async function send(who: Hash, to: string, keep: (hash: string) => void): Promise<string> {
  const data = encodeFunctionData({ abi: ARC_ABI, functionName: "depositForBurnWithHook", args: burnArgs(AMOUNT, to) });
  const hash = await submit(who, ARC_MESSENGER, data);
  keep(hash);
  return done(hash);
}
/** Wait for one that was sent before, perhaps in an earlier visit. */
export const wait = (hash: string): Promise<string> => done(hash as Hash);
