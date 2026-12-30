// AUDIT.md names a test for each fault. Each has to exist, once, and be marked as a test.

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

test("every test that the audit names is there", () => {
  const from = "contracts/sale/src/";
  const code = readdirSync(from).filter((f) => f.startsWith("test")).map((f) => readFileSync(from + f, "utf8")).join("\n");
  const audit = readFileSync("AUDIT.md", "utf8");
  const rows = audit.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| What was wrong"));
  const named = rows.map((l) => /`(\w+)` \|$/.exec(l)?.[1] ?? "");
  assert.equal(named.length, 15);
  assert.equal(new Set(named).size, 15);
  for (const n of [...named, "only_the_admin_changes_the_list_of_funds"]) {
    assert.equal(code.match(new RegExp(`#\\[test\\]\\s+fn ${n}\\(\\)`, "g"))?.length, 1, n);
  }
  for (const f of ["README.md", "app/check/page.tsx"]) assert.match(readFileSync(f, "utf8"), /15 faults found/, f);
});
