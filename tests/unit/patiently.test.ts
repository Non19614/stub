// A server that refuses for a while must not end the run.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { patiently } from "../../lib/patiently";

/** Refuses with these answers, in order, then says "yes". */
const server = (refusals: unknown[]) => {
  const s = {
    asked: 0,
    ask: async (): Promise<string> => {
      const no = refusals[s.asked++];
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- the network library throws plain objects too
      if (no) throw no;
      return "yes";
    },
  };
  return s;
};
const status = (n: number) => Object.assign(new Error(`status ${n}`), { response: { status: n } });

test("too many requests, a server fault and no answer are asked again", async () => {
  const s = server([status(429), status(429), status(503), new TypeError("fetch failed")]);
  assert.equal(await patiently(s.ask, 8, 1), "yes");
  assert.equal(s.asked, 5);
});
test("a plain no is not asked again", async () => {
  const s = server([status(404)]);
  await assert.rejects(patiently(s.ask, 8, 1), /404/);
  assert.equal(s.asked, 1);
});
test("it gives up after the last try, with the real error", async () => {
  const s = server(Array.from({ length: 9 }, () => status(429)));
  await assert.rejects(patiently(s.ask, 3, 1), /429/);
  assert.equal(s.asked, 3);
});
test("each wait is longer than the one before", async () => {
  const times: number[] = [];
  let n = 0;
  await patiently(async () => {
    times.push(performance.now());
    if (n++ < 3) throw status(429);
  }, 8, 40);
  const waits = times.slice(1).map((t, i) => t - times[i]!);
  assert.ok(waits[1]! > waits[0]! && waits[2]! > waits[1]!, waits.join(", "));
});
