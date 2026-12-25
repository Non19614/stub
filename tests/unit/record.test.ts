import assert from "node:assert/strict";
import { test } from "node:test";
import { page, read, type Run, type Visit } from "../../scripts/record";

const v = (way: Visit["way"], ok = true, seconds = 40): Visit => ({
  way, ok, seconds, sale: 7, error: ok ? "" : "the page said: <b>no</b> | [x](https://bad.example)",
  steps: [{ what: "Shares locked", ms: 1000, link: "https://stellar.expert/explorer/testnet/tx/ab" }],
});
const run = (at: string, visits: Visit[]): Run => ({ at, site: "https://stub.example", visits, checks: [{ what: "match", ok: true, said: "" }] });
const all = (ok = true, s = 40): Visit[] => [v("sell", ok, s), v("buy"), v("buy with USDC from Arc")];

test("a failed visit is counted, shown, and kept out of the usual time", () => {
  const p = page([run("2026-12-25T10:00:00Z", all()), run("2026-12-25T16:00:00Z", all(false, 3)), run("2026-12-25T22:00:00Z", all(true, 50))]);
  assert.match(p, /3 visits, 2 without any fault, 1 with one/);
  assert.match(p, /\| sell \| 3 \| 2 \| 1 \| 45s, slowest 50s \|/);
  assert.match(p, /### 2026-12-25 16:00 UTC/);
});
test("a failure from long ago stays on the page", () => {
  const runs = [run("2026-12-25T10:00:00Z", all(false)), ...Array.from({ length: 100 }, () => run("2026-12-26T10:00:00Z", all()))];
  assert.match(page(runs), /### 2026-12-25 10:00 UTC/);
});
test("a run that skipped a way is not without fault", () => {
  assert.match(page([run("2026-12-25T10:00:00Z", [v("sell")])]), /0 without any fault, 1 with one/);
});
test("text from the site cannot add links or columns", () => {
  const p = page([run("2026-12-25T10:00:00Z", all(false))]);
  assert.ok(!p.includes("[x](https://bad.example)") && !p.includes("<b>"));
});
test("a robot that stopped early is a fault, not a gap", () => {
  const r = read("/no/such/file", "2026-12-25T10:00:00Z");
  assert.match(page([r]), /1 with one[^]*robot stopped/i);
});
