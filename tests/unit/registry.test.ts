// The names Stub publishes on Stellar Registry: one for every contract file CI builds,
// each a name the registry accepts.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Deployment } from "../../lib/deploy";
import { linuxHashes } from "../../lib/linux-build";
import { CODE, instances } from "../../lib/registry";

// The registry's rule: an ASCII letter, then letters, digits, "-" or "_", 64 at most.
const VALID = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

test("every contract file has a registry name, and only those", () => {
  assert.deepEqual(Object.keys(CODE).sort(), [...linuxHashes().keys()].sort());
});

test("every name is one the registry accepts, and none repeats", () => {
  const d = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
  const names = [...Object.values(CODE), ...instances(d).map((i) => i.name)];
  for (const n of names) assert.match(n, VALID, n);
  assert.equal(new Set(names).size, names.length);
});

test("each named live contract runs a file that has a name", () => {
  const d = JSON.parse(readFileSync("deployment.json", "utf8")) as Deployment;
  const live = instances(d);
  assert.ok(live.some((i) => i.name === "stub" && i.id === d.stub));
  for (const i of live) assert.ok(CODE[i.file], i.file);
});
