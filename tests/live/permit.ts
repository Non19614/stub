// The issuer's one-time permission, on testnet with throwaway accounts. It must
// work once, and then be refused by the ledger itself: for another address, from
// another sender, and with a later end date.
//
// Run: npx tsx tests/live/permit.ts

import { allowCall } from "../../lib/calls";
import {
  Asset,
  Keypair,
  NETWORK,
  Operation,
  callOp,
  friendbot,
  permitOnce,
  send,
  txLink,
} from "../../lib/stellar";

/** What the ledger says when a permission's number was used before. */
const USED = "Error(Auth, ExistingValue)";

async function main(): Promise<void> {
  const [issuer, one, two] = await Promise.all([friendbot(), friendbot(), friendbot()]);
  const asset = new Asset("TFUND", issuer.publicKey());
  await send(issuer, Operation.setOptions({ setFlags: 3 as number }), { soroban: false });
  await send(issuer, Operation.createStellarAssetContract({ asset }));
  const token = asset.contractId(NETWORK);
  // Any contract address will do: nothing has to exist there yet.
  const [a, b] = [
    new Asset("A", one.publicKey()).contractId(NETWORK),
    new Asset("B", two.publicKey()).contractId(NETWORK),
  ];
  const number = 123_456_789n;
  const use = async (sender: Keypair, who: string, ledgers: number): Promise<string> => {
    const call = allowCall(token, who, true);
    const permit = await permitOnce(issuer, call, number, ledgers);
    return send(sender, callOp(call, [permit])).then(
      (r) => r.hash,
      (e: Error) => `refused: ${e.message.slice(0, 60).trim()}`,
    );
  };
  const first = await use(one, a, 500_000);
  console.log(`first use: ${first.startsWith("refused") ? first : txLink(first)}`);
  const again = [await use(two, b, 500_000), await use(one, b, 600_000), await use(two, a, 1000)];
  again.forEach((r, i) => console.log(`used again, ${i + 1}: ${r}`));
  const ok = !first.startsWith("refused") && again.every((r) => r.includes(USED));
  console.log(ok ? "PASS: a permission works once" : "FAILED");
  process.exit(ok ? 0 : 1);
}
main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 600) : e);
  process.exit(1);
});
