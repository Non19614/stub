// The page for issuers: what a token's settings mean for a sale, and which fund
// contracts Stub can use. Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { factsOf, fitsFund, meaning, readToken, type Func } from "../../lib/fits";
import { USDC_ISSUER } from "../../lib/money";

test("a token is read the ways that wallets and explorers write it", () => {
  const want = { code: "BB1", issuer: USDC_ISSUER };
  for (const s of [`BB1:${USDC_ISSUER}`, ` BB1-${USDC_ISSUER} `, `BB1-${USDC_ISSUER}-1`]) assert.deepEqual(readToken(s), want);
  const typo = USDC_ISSUER.slice(0, -1) + (USDC_ISSUER.endsWith("A") ? "B" : "A");
  for (const s of ["", "BB1", USDC_ISSUER, `BB1:${typo}`, `TOOLONGACODE1:${USDC_ISSUER}`, `B&B:${USDC_ISSUER}`]) {
    assert.equal(readToken(s), null, s);
  }
});

const token = (required: boolean, revocable: boolean, clawback: boolean) =>
  factsOf({
    accounts: { authorized: 7 },
    num_contracts: 1,
    flags: { auth_required: required, auth_revocable: revocable, auth_clawback_enabled: clawback },
  });

test("an open token needs nothing, and a regulated one names each duty and risk", () => {
  assert.deepEqual(meaning(token(false, false, false)).map((l) => l.kind), ["ok", "ok", "ok"]);
  assert.deepEqual(meaning(token(true, true, true)).map((l) => l.kind), ["do", "know", "know"]);
  assert.deepEqual(meaning(token(false, true, false)).map((l) => l.kind), ["ok", "know", "ok"]);
});

const f = (name: string, inputs: unknown[], out: unknown): Func => ({ name, inputs: inputs.map((type) => ({ type })), outputs: [out] });
const open = f("is_open", ["u32"], "bool");
const kinds = (...all: Func[]) => fitsFund(all).map((l) => l.kind);

test("a fund fits with the two functions, whether or not redeem can return an error", () => {
  const plain = f("redeem", ["address", "i128", "u32"], "i128");
  const result = f("redeem", ["address", "i128", "u32"], { result: { ok_type: "i128", error_type: { udt: { name: "E" } } } });
  assert.deepEqual(kinds(open, plain), ["ok", "ok"]);
  assert.deepEqual(kinds(result, open, f("more", [], "bool")), ["ok", "ok"]);
});

test("a missing function, a wrong type or a wrong answer does not fit", () => {
  assert.deepEqual(kinds(), ["do", "do"]);
  assert.deepEqual(kinds(open, f("redeem", ["address", "i128"], "i128")), ["ok", "do"]);
  assert.deepEqual(kinds(open, f("redeem", ["address", "u128", "u32"], "i128")), ["ok", "do"]);
  assert.deepEqual(kinds(f("is_open", ["u32"], "u32"), f("redeem", ["address", "i128", "u32"], "bool")), ["do", "do"]);
});
