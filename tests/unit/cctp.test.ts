// Money sent over the bridge with a wrong address is lost for good, so the address is
// built and read here against a real message that Circle signed on 25 December 2026:
// 0.80 test USDC, Arc transaction 0x6a6606cc5a343a64ca24feebcd8a223cd76bf73f2ecd9d1c9a80c7eba5cd6ca6
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { FORWARDER_32, hookFor, readMessage } from "../../lib/cctp";

const REAL =
  "0x000000010000001a0000001b7d66d40789c7786eb77a2708fa978dedc70ab236f6a6192154769bc00a65c33d0000000000000000000000008fe6b999dc680ccfdd5bf7eb0974218be2542daada6f9ee0786c812344d82817ef19b648b4af120f8bd10bf658e6b99eacff24b83de86ac50b47eaf2840fe23e48179551660fd1072fba6f445d4a6bd7af4ab93e000003e8000007d00000000100000000000000000000000036000000000000000000000000000000000000003de86ac50b47eaf2840fe23e48179551660fd1072fba6f445d4a6bd7af4ab93e00000000000000000000000000000000000000000000000000000000000c3500000000000000000000000000704405af579f3e10cef061d4a5e95f14ad3f47b600000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000384342354253484e484336334b54345732524f4c535756374c4351594157574c5a4a414656524c584247595147574b594e53475251545a5145";
const WALLET = "CB5BSHNHC63KT4W2ROLSWV7LCQYAWWLZJAFVRLXBGYQGWKYNSGRQTZQE";
const bend = (at: number): string => {
  const b = Buffer.from(REAL.slice(2), "hex");
  b[at]! ^= 1;
  return `0x${b.toString("hex")}`;
};

test("a real message: who gets it, how much, and from where", () => {
  assert.deepEqual(readMessage(REAL), { from: 26, to: 27, amount: 800_000n, recipient: WALLET, forwarded: true });
});
test("the hook we build is the one in the real message", () => {
  assert.ok(REAL.endsWith(hookFor(WALLET).slice(2)));
  assert.equal(FORWARDER_32.length, 66);
});
test("a message that would strand the money is noticed", () => {
  // The one who may deliver it (header), and the one who gets it first (body).
  for (const at of [108, 139, 148 + 36, 148 + 67]) assert.equal(readMessage(bend(at)).forwarded, false, String(at));
});
test("another recipient is read as another recipient", () => {
  assert.notEqual(readMessage(bend(376 + 32 + 5)).recipient, WALLET);
});
test("only a Stellar address can be written into the hook", () => {
  for (const bad of ["", "0x704405Af579F3e10ceF061D4a5e95f14AD3f47b6", WALLET.slice(1), `${WALLET.slice(0, -1)}A`]) {
    assert.throws(() => hookFor(bad), /not a Stellar address/);
  }
});
test("rubbish and cut-off messages are refused", () => {
  for (const bad of ["", "0x", "0xzz", "0x00", REAL.slice(0, 700), REAL.slice(0, -4)]) assert.throws(() => readMessage(bad));
});
