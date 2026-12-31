// Publishes the code of Stub's live contracts on Stellar Registry, and names the live
// contracts there. The code is already on testnet, so only its hash is published: the
// same hash that contracts/linux.sha256 holds and that CI builds and attests.
//
// Run: npm run registry            look first, then publish what is missing
//      npm run registry -- look    only look
//
// Needs ISSUER_SECRET, the test issuer's key (testnet only), from .env. Each name can be changed
// later only by the same key. Safe to run again: what is already there is skipped.

import { existsSync, readFileSync } from "node:fs";
import type { Deployment } from "../lib/deploy";
import { issuerKey } from "../lib/keys";
import { linuxHashes } from "../lib/linux-build";
import { CHANNEL, CODE, VERSION, channel, instances, publishedHash, registeredId, str } from "../lib/registry";
import { addr, nativeToScVal, sendCall, txLink, xdr } from "../lib/stellar";

const hashVal = (hex: string): xdr.ScVal => nativeToScVal(Buffer.from(hex, "hex"));

async function main(): Promise<void> {
  const look = process.argv[2] === "look";
  const d = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
  const want = linuxHashes();
  const chan = await channel();
  if (!look && !process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");
  const me = look ? undefined : issuerKey();
  let missing = 0;
  let wrong = 0;
  console.log(`Stellar Registry, channel "${CHANNEL}": ${chan}`);

  for (const [file, name] of Object.entries(CODE)) {
    const hash = want.get(file);
    if (!hash) throw new Error(`${file} is not in contracts/linux.sha256`);
    const got = await publishedHash(chan, name);
    if (got === hash) {
      console.log(`ok      ${CHANNEL}/${name}  ${file}  ${hash}`);
      continue;
    }
    if (got) {
      wrong++;
      console.log(`CHANGED ${CHANNEL}/${name} holds ${got}, but ${file} is ${hash}. Raise VERSION in lib/registry.ts`);
      continue;
    }
    missing++;
    if (!me) {
      console.log(`missing ${CHANNEL}/${name}  ${file}`);
      continue;
    }
    const r = await sendCall(me, {
      contract: chan,
      fn: "publish_hash",
      args: [str(name), addr(me.publicKey()), hashVal(hash), str(VERSION)],
    });
    console.log(`published ${CHANNEL}/${name} ${VERSION}  ${txLink(r.hash)}`);
  }

  for (const { name, id, file } of instances(d)) {
    const got = await registeredId(chan, name);
    if (got === id) {
      console.log(`ok      ${CHANNEL}/${name}  ${id}  runs ${file}`);
      continue;
    }
    if (got) {
      wrong++;
      console.log(`CHANGED ${CHANNEL}/${name} names ${got}, not the live ${id}`);
      continue;
    }
    missing++;
    if (!me) {
      console.log(`missing ${CHANNEL}/${name}  ${id}`);
      continue;
    }
    const r = await sendCall(me, {
      contract: chan,
      fn: "register_contract",
      args: [str(name), addr(id), addr(me.publicKey())],
    });
    console.log(`named  ${CHANNEL}/${name} -> ${id}  ${txLink(r.hash)}`);
  }

  if (wrong) throw new Error(`${wrong} name(s) on the registry do not match. See above.`);
  if (look && missing) throw new Error(`${missing} name(s) not published yet. Run: npm run registry`);
  console.log("PASS: the registry matches the live contracts and contracts/linux.sha256");
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
