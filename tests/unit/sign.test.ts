// The network refuses a transaction that carries a signature nobody needs. A visitor who
// came back with a wallet from before the lenders' pool met exactly that.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { Account } from "@stellar/stellar-sdk";
import { Asset, Keypair, NETWORK, Operation, TransactionBuilder, signNeeded, type Op } from "../../lib/stellar";

const [payer, issuer, visitor] = [Keypair.random(), Keypair.random(), Keypair.random()] as [Keypair, Keypair, Keypair];
const asset = new Asset("TEST", issuer.publicKey());
const trust = Operation.changeTrust({ asset, source: visitor.publicKey() });
const gift = Operation.payment({ source: issuer.publicKey(), destination: visitor.publicKey(), asset, amount: "1" });

/** Whose signatures the server's part of it carries. */
function signedBy(...ops: Op[]): Keypair[] {
  let b = new TransactionBuilder(new Account(payer.publicKey(), "1"), { fee: "100", networkPassphrase: NETWORK });
  for (const op of ops) b = b.addOperation(op);
  const tx = b.setTimeout(60).build();
  signNeeded(tx, [payer, issuer, payer]);
  const by = [payer, issuer, visitor].filter((k) => tx.signatures.some((s) => k.verify(tx.hash(), s.signature.toXdr("raw").subarray(4))));
  // As encoded: four bytes for the length, then the signature.
  assert.equal(tx.signatures.length, by.length); // nobody signs twice
  return by;
}

test("the issuer signs only when it gives something", () => {
  assert.deepEqual(signedBy(trust), [payer]);
  assert.deepEqual(signedBy(trust, gift), [payer, issuer]);
});
