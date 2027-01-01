// The record that `npm run judge` reads without a network: it is whole, and a change to it shows.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { codeOf, gained, readTx, type SavedTx, type Story } from "../../lib/evidence";
import { linuxHashes } from "../../lib/linux-build";

const story = JSON.parse(readFileSync("evidence/story.json", "utf8")) as Story;
const sale = story.tx.adaSells;
/** The same bytes, with one of them changed. */
const bent = (base64: string, at: number): string => {
  const b = Buffer.from(base64, "base64");
  b[at < 0 ? b.length + at : at]! ^= 1;
  return b.toString("base64");
};

test("a kept transaction reads back with its payments", () => {
  const r = readTx(sale);
  assert.equal(r.ok, true);
  assert.equal(gained(r, story.seller.ada, "USDC"), 70_000_000n);
  assert.equal(gained(r, story.seller.ada, "TFUND"), -100_000_000n);
  assert.equal(readTx(story.tx.theft).ok, false);
});

test("a change to a kept transaction is noticed, wherever it is", () => {
  const broken: [string, SavedTx, RegExp][] = [
    ["its contents", { ...sale, envelope: bent(sale.envelope, 60) }, /hash to|signed/],
    ["its signature", { ...sale, envelope: bent(sale.envelope, -3) }, /not signed by/],
    ["an amount in an event", { ...sale, events: sale.events.map((e, i) => (i === sale.events.length - 3 ? bent(e, -3) : e)) }, /events are not/],
    ["an event left out", { ...sale, events: sale.events.slice(1) }, /events are not/],
    ["another transaction's hash", { ...sale, hash: story.tx.theft.hash }, /hash to/],
  ];
  for (const [what, tx, why] of broken) assert.throws(() => readTx(tx), why, what);
});

test("a contract's entry names its code, and only its own", () => {
  const [[id, entry], [, other]] = Object.entries(story.contracts) as [[string, string], [string, string]];
  assert.ok([...linuxHashes().values()].includes(codeOf(id, entry)));
  assert.throws(() => codeOf(id, other), /another contract/);
});
