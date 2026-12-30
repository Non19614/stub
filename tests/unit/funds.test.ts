import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FUNDS, made, near, outcome, sumOf } from "../../lib/funds";
import { FINISHED } from "../../lib/cases";
import { dollars, sum } from "../../lib/replay";

const OURS = { pay: 70, share: 50 };
const two = (n: bigint): string => (n < 0n ? "-" : "") + near(n);

test("at 70% the lenders lose on three of the ten funds, and lose in all", () => {
  const all = sumOf(FUNDS, OURS);
  assert.deepEqual([all.count, all.losing, two(all.lenders), two(all.seller), two(all.waited)], [10, 3, "-4.83", "79.05", "74.22"]);
  assert.equal(made(all).toFixed(1), "-6.9");
  assert.deepEqual(
    FUNDS.filter((f) => outcome(f, OURS).lenders < 0n).map((f) => f.name),
    ["Behringer Harvard Opportunity REIT I", "KBS Growth & Income REIT", "Strategic Realty Trust"],
  );
});

test("in the window as first written they lose on one of eight, and make money in all", () => {
  const first = sumOf(FUNDS.filter((f) => !f.added), OURS);
  assert.deepEqual([first.count, first.losing, made(first).toFixed(1)], [8, 1, "13.1"]);
});

test("the document says what the sums say", () => {
  const doc = readFileSync("docs/measure/ten-funds.md", "utf8").replace(/\s+/g, " ");
  for (const s of ["lose on 3", "6.9%", "lose on 1 and make 13.1%"]) assert.ok(doc.includes(s), s);
});

test("the README says what the page says", () => {
  const all = sumOf(FUNDS, OURS);
  const readme = readFileSync("README.md", "utf8");
  for (const n of [all.waited, all.seller, all.lenders]) assert.ok(readme.includes(near(n)), near(n));
});

test("nothing appears or is lost, whatever the terms", () => {
  for (const f of FUNDS)
    for (const pay of [50, 70, 90])
      for (const share of [0, 50, 90]) {
        const o = outcome(f, { pay, share });
        assert.equal(o.seller + o.lenders, o.waited);
      }
});

test("KBS Legacy has the same payments here as in its replay", () => {
  const f = FUNDS.find((x) => x.name.startsWith("KBS Legacy"))!;
  assert.equal(dollars(sum(FINISHED.paid)), `$${Number(f.paid).toFixed(2)}`);
});
