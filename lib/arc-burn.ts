// The one call that sends USDC from Arc to Stellar, for our test buyer and for a
// visitor's own wallet alike, so that there is one place to get the addresses right.

import { parseAbi } from "viem";
import { ARC_USDC, FORWARDER_32, STELLAR_DOMAIN, hookFor } from "./cctp";

export const ARC_ABI = parseAbi([
  "function approve(address,uint256) returns (bool)",
  "function allowance(address,address) view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function depositForBurnWithHook(uint256,uint32,bytes32,address,bytes32,uint256,uint32,bytes)",
]);

/** `amount` in USDC's 6 decimals, to the Stellar address `to`. No fee, at the fast speed. */
export const burnArgs = (amount: bigint, to: string) =>
  [amount, STELLAR_DOMAIN, FORWARDER_32, ARC_USDC, FORWARDER_32, 0n, 1000, hookFor(to)] as const;
