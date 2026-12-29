// Node only. Every server-side test account is worked out from the issuer secret,
// so nothing has to be stored and any server instance can rebuild it.

import { createHmac } from "node:crypto";
import { Keypair } from "@stellar/stellar-sdk";

/** Accounts that pay for creating new visitors. */
export const POOL_SIZE = 40;

export function issuerKey(): Keypair {
  const secret = process.env.ISSUER_SECRET;
  if (!secret) throw new Error("ISSUER_SECRET is not set");
  return Keypair.fromSecret(secret);
}

const mac = (label: string): Buffer =>
  createHmac("sha256", issuerKey().rawSecretKey()).update(label).digest();

export const buyerKey = (n: 1 | 2): Keypair => Keypair.fromRawEd25519Seed(mac(`buyer:${n}`));
export const poolKey = (n: number): Keypair => Keypair.fromRawEd25519Seed(mac(`pool:${n}`));
/** Sends the server's transactions for one visitor, so visitors never clash. */
export const senderFor = (place: string): Keypair =>
  Keypair.fromRawEd25519Seed(mac(`sender:${place}`));
/** Sends the top-ups and the interest checks. */
export const upkeepKey = (): Keypair => Keypair.fromRawEd25519Seed(mac("upkeep"));
/** Our test seller, who keeps a few sales open on the Market page: lib/house.ts. */
export const houseKey = (): Keypair => Keypair.fromRawEd25519Seed(mac("house"));
/** Our test lender: the first in the pool of lib/pool.ts, and who gives visitors test USDC. */
export const lenderKey = (): Keypair => Keypair.fromRawEd25519Seed(mac("lender"));
/** Our test buyer on Arc, another chain. */
export const arcSecret = (): `0x${string}` => `0x${mac("arc:buyer").toString("hex")}`;
/** The server's own mark on a text, so it can recognise it later. */
export const sign = (text: string): string => mac(`mark:${text}`).toString("base64url");
