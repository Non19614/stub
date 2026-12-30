import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ALL, CAREFUL, FUNDS, MORE, made, near, outcome, sellersSay, sumOf } from "../../lib/funds";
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

const at = (funds: typeof FUNDS, pay: number): string => {
  const s = sumOf(funds, { pay, share: 50 });
  return `${Math.abs(made(s)).toFixed(1)}% ${s.losing}/${s.count}`;
};
test("both tests together: about break-even at 70%, better for lenders at 60%", () => {
  assert.deepEqual([FUNDS, MORE, ALL, CAREFUL].map((f) => at(f, 70)), ["6.9% 3/10", "17.1% 2/13", "6.7% 5/23", "1.7% 5/22"]);
  assert.deepEqual([FUNDS, MORE, ALL, CAREFUL].map((f) => at(f, 60)), ["2.8% 3/10", "29.4% 1/13", "17.8% 4/23", "12.2% 4/22"]);
  assert.equal(new Set(ALL.map((f) => f.name)).size, 23);
});

test("one more total loss would undo it, as the page says", () => {
  const zero = { ...FUNDS[0]!, name: "Realmark V", paid: "0" };
  const minus = (funds: typeof FUNDS): string => made(sumOf([...funds, zero], OURS)).toFixed(1);
  assert.deepEqual([minus(ALL), minus(CAREFUL)], ["2.2", "-2.7"]);
});

test("a guarantee of 30% of the cash gives 20.3% on the new funds, with one loss", () => {
  let total = 0n;
  let losing = 0;
  for (const f of MORE) {
    const l = outcome(f, OURS).lenders;
    const most = sumOf([f], OURS).put * 30n / 100n;
    const left = l < 0n ? (-l < most ? 0n : l + most) : l;
    if (left < 0n) losing++;
    total += left;
  }
  assert.deepEqual([((Number(total) / Number(sumOf(MORE, OURS).put)) * 100).toFixed(1), losing], ["20.3", 1]);
});

test("a last payment by Guggenheim could move the totals by 0.1 at most", () => {
  const more = (funds: typeof FUNDS): string =>
    made(sumOf(funds.map((f) => (f.name.startsWith("Guggenheim") ? { ...f, paid: "23.42" } : f)), OURS)).toFixed(1);
  assert.deepEqual([more(ALL), more(CAREFUL)], ["6.8", "1.8"]);
});

test("the line about sellers follows the terms", () => {
  assert.equal(sellersSay(sumOf(ALL, OURS)), "Selling to Stub cost these sellers about 5% overall, and most of the money came on day one.");
  assert.equal(sellersSay(sumOf(FUNDS, OURS)), "Selling to Stub left these sellers about 7% better off overall, and most of the money came on day one.");
  assert.match(sellersSay(sumOf(ALL, { pay: 60, share: 50 })), /cost these sellers about 12% overall/);
});

test("the README, the limits and the rule say what the sums say", () => {
  const read = (f: string): string => readFileSync(f, "utf8").replace(/\s+/g, " ");
  for (const f of ["README.md", "LIMITS.md"]) for (const n of ["6.9%", "17.1%", "6.7%", "1.7%"]) assert.ok(read(f).includes(n), `${f} ${n}`);
  for (const n of ["20.3%", "17.1%", "6.7%", "1.7%", "17.8%", "12.2%", "2.2%", "2.7%"]) assert.ok(read("docs/measure/guarantee.md").includes(n), n);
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
