// Work nobody should have to ask for: keep the demo's own accounts supplied, and
// restart a buyer's interest when their fund has shut. Node only. Safe to run at
// any time and as often as you like: it reads first and acts only when needed.

import deployment from "../deployment.json";
import { readCredit, readOwed, saleCall, withdrawCall } from "./calls";
import { UNIT } from "./demo";
import { POOL_SIZE, buyerKey, issuerKey, poolKey, upkeepKey } from "./keys";
import {
  Address,
  Keypair,
  accountsOf,
  addr,
  balance,
  callOp,
  friendbotFor,
  i128,
  patient,
  scValToNative,
  send,
  sendCall,
  server,
  u32,
  xdr,
} from "./stellar";

export interface Levels {
  /** Refill when an account has less than this. */
  buyerLow: bigint;
  buyerRefill: bigint;
  fundLow: bigint;
  fundRefill: bigint;
  /** Take a test buyer's money out of the contract once it reaches this. */
  creditHigh: bigint;
  /** XLM for fees and for creating visitors. */
  xlmLow: number;
}
export const LEVELS: Levels = {
  buyerLow: 10_000n * UNIT,
  buyerRefill: 80_000n * UNIT,
  fundLow: 100_000n * UNIT,
  fundRefill: 1_000_000n * UNIT,
  creditHigh: 1_000n * UNIT,
  xlmLow: 2_000,
};

/** Returns what it did, in words. An empty list means nothing was needed. */
export async function topUp(levels: Levels = LEVELS): Promise<string[]> {
  const did: string[] = [];
  const issuer = issuerKey();
  const sender = upkeepKey();
  const { stub, cash, fund } = deployment;

  // Test XLM first, because the steps below need it. The faucet refills accounts.
  const pool = Array.from({ length: POOL_SIZE }, (_, i) => poolKey(i));
  const own = [issuer, sender, buyerKey(1), buyerKey(2), ...pool].map((k) => k.publicKey());
  const held = await accountsOf(own);
  const low = own.filter((pub) => (held.get(pub)?.xlm ?? 0) < levels.xlmLow);
  for (let i = 0; i < low.length; i += 10) {
    await Promise.all(low.slice(i, i + 10).map(friendbotFor));
  }
  if (low.length) did.push(`refilled test XLM in ${low.length} accounts`);

  const mint = async (to: string, amount: bigint): Promise<void> => {
    const op = callOp(
      { contract: cash, fn: "mint", args: [addr(to), i128(amount)] },
      undefined,
      issuer.publicKey(),
    );
    await send(sender, op, { signers: [sender, issuer] });
  };
  for (const n of [1, 2] as const) {
    const who = buyerKey(n).publicKey();
    const credit = await readCredit(stub, cash, who);
    if (credit > 0n && credit >= levels.creditHigh) {
      await sendCall(sender, withdrawCall(stub, cash, who));
      did.push(`withdrew ${credit / UNIT} TUSD for test buyer ${n}`);
    }
    if ((await balance(cash, who)) < levels.buyerLow) {
      await mint(who, levels.buyerRefill);
      did.push(`gave test buyer ${n} ${levels.buyerRefill / UNIT} TUSD`);
    }
  }
  if ((await balance(cash, fund)) < levels.fundLow) {
    await mint(fund, levels.fundRefill);
    did.push(`gave the test fund ${levels.fundRefill / UNIT} TUSD`);
  }
  return did;
}

const saleSlot = (id: number): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(deployment.stub).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Sale"), u32(id)]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );

/** Sold sales whose interest is stopped. Reads 200 sales per request. */
async function stoppedSales(): Promise<number[]> {
  const found: number[] = [];
  for (let from = 1; ; from += 200) {
    const ids = Array.from({ length: 200 }, (_, i) => from + i);
    const { entries } = await patient(() => server.getLedgerEntries(...ids.map(saleSlot)));
    for (const e of entries) {
      if (e.val.type !== "contractData") continue;
      const s = scValToNative(e.val.contractData.val) as {
        stage: number;
        payable: boolean;
      };
      const [, id] = scValToNative(e.val.contractData.key) as [string, number];
      if (s.stage === 1 && s.payable) found.push(id);
    }
    if (entries.length === 0) return found;
  }
}

/**
 * Call `mark_closed` on every sale whose fund has shut, or whose shares the issuer
 * has frozen. Returns the sale ids.
 */
export async function restartInterest(only?: number): Promise<number[]> {
  const sender: Keypair = upkeepKey();
  const done: number[] = [];
  for (const id of await stoppedSales()) {
    if (only !== undefined && id !== only) continue;
    const now = await readOwed(deployment.stub, id);
    if (now.fundOpen && !now.frozen) continue;
    await sendCall(sender, saleCall(deployment.stub, "mark_closed", id));
    done.push(id);
  }
  return done;
}
