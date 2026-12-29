// Copies Blend's live lending pool from testnet into a file, so that the pool contract's
// tests run against Blend's own compiled code and its real numbers, not a stand-in.
// It only reads. The copy that the tests use is contracts/pool/testdata/blend.json.
//
// Run: npx tsx scripts/blend-copy.ts   (needs the stellar CLI, to write XDR as JSON)

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { BLEND, BLEND_USDC, BLEND_USDC_ISSUER } from "../lib/pool";
import { Address, Keypair, NETWORK, addr, server, xdr } from "../lib/stellar";

const OUT = "contracts/pool/testdata/blend.json";
/** The code that Blend publishes for its v2 lending pool: blend-utils, testnet.contracts.json. */
const CODE = "a41fc53d6753b6c04eb15b021c55052366a4c8e0e21bc72700f461264ec1350e";

const json = (type: string, base64: string): unknown =>
  JSON.parse(
    execFileSync("stellar", ["xdr", "decode", "--type", type, "--input", "single-base64", "--output", "json"], {
      input: base64,
      stdio: ["pipe", "pipe", "ignore"],
    }).toString(),
  );

const sym = (s: string): xdr.ScVal => xdr.ScVal.scvSymbol(s);
const stored = (contract: string, key: xdr.ScVal): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contract).toScAddress(),
      key,
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
const instance = xdr.ScVal.scvLedgerKeyContractInstance();
const of = (name: string, of: xdr.ScVal): xdr.ScVal => xdr.ScVal.scvVec([sym(name), of]);

async function main(): Promise<void> {
  const cash = addr(BLEND_USDC);
  const keys = [
    stored(BLEND, instance),
    xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: Buffer.from(CODE, "hex") })),
    stored(BLEND, of("ResConfig", cash)),
    stored(BLEND, of("ResData", cash)),
    stored(BLEND_USDC, instance),
    stored(BLEND_USDC, of("Balance", addr(BLEND))),
    xdr.LedgerKey.account(
      new xdr.LedgerKeyAccount({ accountId: Keypair.fromPublicKey(BLEND_USDC_ISSUER).xdrPublicKey() }),
    ),
  ];
  const { entries, latestLedger } = await server.getLedgerEntries(...keys);
  if (entries.length !== keys.length) throw new Error(`only ${entries.length} of ${keys.length} are there`);
  const { protocolVersion } = await server.getLatestLedger();
  const now = Math.floor(Date.now() / 1000);
  const ledger_entries = entries.map((e) => {
    const entry = new xdr.LedgerEntry({
      lastModifiedLedgerSeq: e.lastModifiedLedgerSeq ?? 0,
      data: e.val,
      ext: xdr.LedgerEntryExt.v0(),
    });
    const key = json("LedgerKey", e.key.toXdr("base64"));
    return [key, [json("LedgerEntry", entry.toXdr("base64")), e.liveUntilLedgerSeq ?? null]];
  });
  const copy = {
    protocol_version: Number(protocolVersion),
    sequence_number: latestLedger,
    timestamp: now,
    network_id: createHash("sha256").update(NETWORK).digest("hex"),
    base_reserve: 5_000_000,
    min_persistent_entry_ttl: 4_096,
    min_temp_entry_ttl: 16,
    max_entry_ttl: 6_312_000,
    ledger_entries,
  };
  writeFileSync(OUT, `${JSON.stringify(copy)}\n`);
  console.log(`Copied ${entries.length} entries as of ledger ${latestLedger} to ${OUT}`);
}

main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? e.message : e);
  process.exit(1);
});
