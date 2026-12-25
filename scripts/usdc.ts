// Sets up bids from another chain: our test buyer on Arc, and a test fund on Stellar
// that pays in Circle's testnet USDC. Safe to run again: it does only what is missing.
//
// It needs the issuer key from .env, and testnet USDC from Circle's free faucet. It
// never prints a key.
//
// Run: npm run usdc

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Address, Operation } from "@stellar/stellar-sdk";
import { randomBytes } from "node:crypto";
import { allowBridge, arcAddress, arcBalance, attested, burn } from "../lib/arc";
import { allowCall, approvalCall, mayHold } from "../lib/calls";
import { FORWARDER, readMessage } from "../lib/cctp";
import type { Deployment } from "../lib/deploy";
import { issuerKey } from "../lib/keys";
import { linuxHashes } from "../lib/linux-build";
import { ARC_BID, FROM_ARC, USDC } from "../lib/money";
import { addr, balance, send, sendCall, txLink, view, xdr } from "../lib/stellar";

const OUT = "deployment.json";
/** In Arc's 6 decimals. */
const WHOLE = 1_000_000n;
const FOR_THE_FUND = 5n * WHOLE;
const say = (s: string): void => console.log(s);
const usdc = (n: bigint, decimals: number): string => (Number(n) / 10 ** decimals).toFixed(2);

async function main(): Promise<void> {
  if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");
  const issuer = issuerKey();
  const live = JSON.parse(readFileSync(OUT, "utf8")) as Deployment;
  if (live.issuer !== issuer.publicKey()) throw new Error(`the key in .env is not the issuer in ${OUT}`);

  const has = await arcBalance();
  say(`Our test buyer on Arc: ${arcAddress()}\n  has ${usdc(has, 6)} test USDC`);

  // 1. The fund. Its code is on the ledger already, the same as our first test fund's.
  if (!live.usdcFund) {
    const wasmHash = Buffer.from(linuxHashes().get("fund.wasm")!, "hex");
    const args = [addr(live.issuer), addr(live.shares), addr(USDC)];
    const made = await send(
      issuer,
      Operation.createCustomContract({ address: new Address(live.issuer), wasmHash, salt: randomBytes(32), constructorArgs: args }),
    );
    live.usdcFund = String(made.value);
    writeFileSync(OUT, `${JSON.stringify(live, null, 2)}\n`);
    say(`Made a test fund that pays in USDC: ${live.usdcFund}`);
  }
  const fund = live.usdcFund;
  const triple = [addr(fund), addr(live.shares), addr(USDC)];
  if (!(await view(live.stub, "is_approved", ...triple))) {
    const r = await sendCall(issuer, approvalCall(live.stub, "approve", fund, live.shares, USDC));
    say(`Stub accepts it: ${txLink(r.hash)}`);
  }

  // The fund gets the shares back when it pays, so the issuer must let it hold them.
  if (!(await mayHold(live.shares, fund))) {
    const r = await sendCall(issuer, allowCall(live.shares, fund, true));
    say(`It may take the test shares back: ${txLink(r.hash)}`);
  }

  // 2. The money. The fund's part goes over the same bridge.
  const held = await balance(USDC, fund);
  say(`The fund ${fund}\n  has ${usdc(held, 7)} test USDC`);
  const poor = held < FROM_ARC.shares * 20n;
  if (has < (poor ? FOR_THE_FUND : 0n) + WHOLE) {
    say("\nNEXT: it needs free test money.\n  1. Open https://faucet.circle.com\n  2. Choose USDC and Arc Testnet");
    say(`  3. Paste ${arcAddress()} and send\n  4. Run this again: npm run usdc`);
    return;
  }
  const allowed = await allowBridge();
  if (allowed) say(`The bridge may take our test buyer's USDC: ${txLink(allowed)}`);
  if (poor) {
    const hash = await burn(FOR_THE_FUND, fund);
    say(`${usdc(FOR_THE_FUND, 6)} USDC left Arc: ${txLink(hash)}`);
    const m = await attested(hash, 300_000);
    if (!m) throw new Error(`Circle has not signed ${hash} yet`);
    const d = readMessage(m.message);
    if (!d.forwarded || d.recipient !== fund) throw new Error("the message names somebody else");
    const bytes = (h: string) => xdr.ScVal.scvBytes(Buffer.from(h.slice(2), "hex") as never);
    const r = await sendCall(issuer, { contract: FORWARDER, fn: "mint_and_forward", args: [bytes(m.message), bytes(m.attestation)] });
    say(`It arrived in the fund on Stellar: ${txLink(r.hash)}`);
  }
  const left = (await arcBalance()) / (ARC_BID / 10n + 5_000n);
  say(`\nREADY. Enough for about ${left} bids from Arc.`);
}

main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message.slice(0, 500) : e);
  process.exit(1);
});
