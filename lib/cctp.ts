// Circle's bridge (CCTP), for testnet USDC from Arc to Stellar. The USDC is destroyed
// on Arc, Circle signs that it was, and it is made again on Stellar.
//
// No network and no keys in here. The rule that matters: money sent with a wrong
// address is lost for good, so what is sent is built in one place, and checked again
// before we pay to deliver it.

import { StrKey } from "@stellar/stellar-sdk";

export const ARC_DOMAIN = 26;
export const STELLAR_DOMAIN = 27;
export const ARC_USDC = "0x3600000000000000000000000000000000000000";
export const ARC_MESSENGER = "0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA";
/** Circle's contract on Stellar that receives the USDC and passes it on. */
export const FORWARDER = "CA66Q2WFBND6V4UEB7RD4SAXSVIWMD6RA4X3U32ELVFGXV5PJK4T4VSZ";
export const CIRCLE = "https://iris-api-sandbox.circle.com";

const hex = (b: Uint8Array): `0x${string}` => `0x${Buffer.from(b).toString("hex")}`;
/** The forwarder's address in the form Arc needs. */
export const FORWARDER_32 = hex(StrKey.decodeContract(FORWARDER) as Uint8Array);

/** Tells the forwarder who gets the money: 24 empty bytes, version 0, a length, the address. */
export function hookFor(to: string): `0x${string}` {
  if (!StrKey.isValidContract(to) && !StrKey.isValidEd25519PublicKey(to)) {
    throw new Error("not a Stellar address");
  }
  const b = Buffer.alloc(32 + to.length);
  b.writeUInt32BE(to.length, 28);
  b.write(to, 32, "ascii");
  return hex(b);
}

export interface Delivery {
  from: number;
  to: number;
  /** In USDC's 6 decimals. */
  amount: bigint;
  /** The Stellar address that gets it. */
  recipient: string;
  /** Both must be the forwarder, or the money cannot arrive. */
  forwarded: boolean;
}

/** Reads the message Circle signed. Throws if it is not one for the forwarder's kind of hook. */
export function readMessage(message: string): Delivery {
  if (!/^0x([0-9a-f]{2})+$/i.test(message)) throw new Error("not a message");
  const m = Buffer.from(message.slice(2), "hex");
  // A header of 148 bytes, a body of 228, then the hook.
  const [body, hook] = [148, 376];
  if (m.length < hook + 32) throw new Error("the message is too short");
  const n = m.readUInt32BE(hook + 28);
  if (n > 80 || m.length < hook + 32 + n) throw new Error("the hook is cut off");
  const is = (at: number): boolean => hex(m.subarray(at, at + 32)) === FORWARDER_32;
  return {
    from: m.readUInt32BE(4),
    to: m.readUInt32BE(8),
    amount: BigInt(hex(m.subarray(body + 68, body + 100))),
    recipient: m.toString("ascii", hook + 32, hook + 32 + n),
    // The one who may deliver it, in the header, and the one who gets it first, in the body.
    forwarded: is(108) && is(body + 36),
  };
}
