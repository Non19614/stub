// What our server pays for. Each test is a try at getting it to pay for something else,
// or to lend its own account's permission.
// Run: npm run test:unit

import assert from "node:assert/strict";
import { test } from "node:test";
import { Address, Keypair, StrKey, nativeToScVal, xdr } from "@stellar/stellar-sdk";
import { NotPaidFor, PASSKEY_CHECKER, WALLET_CODE, newWallet, paidCall } from "../../lib/passkey-wallet";
import { markOf } from "../../lib/request";

const contract = (n: number): string => StrKey.encodeContract(Buffer.alloc(32, n));
const [STUB, WALLET, OTHER] = [contract(1), contract(2), contract(3)] as [string, string, string];
const sc = (a: string) => new Address(a).toScAddress();
const invoke = (to: string, fn: string) =>
  new xdr.InvokeContractArgs({ contractAddress: sc(to), functionName: fn, args: [] });
const func = (to: string, fn: string): string =>
  xdr.HostFunction.hostFunctionTypeInvokeContract(invoke(to, fn)).toXdr("base64");
const by = (who: string) =>
  xdr.SorobanCredentials.sorobanCredentialsAddress(
    new xdr.SorobanAddressCredentials({ address: sc(who), nonce: 1n, signatureExpirationLedger: 9, signature: xdr.ScVal.scvVoid() }),
  );
const permit = (credentials: xdr.SorobanCredentials, fn = "accept"): string =>
  new xdr.SorobanAuthorizationEntry({
    credentials,
    rootInvocation: new xdr.SorobanAuthorizedInvocation({
      function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(invoke(STUB, fn)),
      subInvocations: [],
    }),
  }).toXdr("base64");
const mine = permit(by(WALLET));
const ours = permit(xdr.SorobanCredentials.sorobanCredentialsSourceAccount());
const refused = (s: unknown, why: RegExp) =>
  assert.throws(() => paidCall(s, STUB, WALLET), (e) => e instanceof NotPaidFor && why.test(e.message));

test("a call on Stub, signed by the visitor's own wallet, is paid for", () => {
  assert.equal(paidCall({ func: func(STUB, "accept"), auth: [mine] }, STUB, WALLET).fn, "accept");
});
test("our own account's permission is never lent", () => {
  refused({ func: func(STUB, "accept"), auth: [ours] }, /no address/);
  refused({ func: func(STUB, "accept"), auth: [mine, ours] }, /not signed by this wallet|no address/);
  refused({ func: func(STUB, "accept"), auth: [] }, /not signed by this wallet/);
});
test("another wallet's permission is refused", () => {
  refused({ func: func(STUB, "accept"), auth: [permit(by(OTHER))] }, /not signed by this wallet/);
  refused({ func: func(STUB, "accept"), auth: [permit(by(Keypair.random().publicKey()))] }, /not signed/);
});
test("another contract, or a function that is not a visitor's, is refused", () => {
  refused({ func: func(OTHER, "accept"), auth: [mine] }, /not the Stub contract/);
  for (const fn of ["approve", "set_admin", "upgrade", "__constructor"]) {
    refused({ func: func(STUB, fn), auth: [permit(by(WALLET), fn)] }, /not a visitor's call/);
  }
});
test("on the lenders' pool, only a visitor's own four calls are paid for", () => {
  const POOL = contract(4);
  const paid = (fn: string, auth: string[]) => paidCall({ func: func(POOL, fn), auth }, STUB, WALLET, [POOL]).fn;
  for (const fn of ["sell_now", "deposit", "leave"]) {
    assert.equal(paid(fn, [permit(by(WALLET), fn)]), fn);
    assert.throws(() => paid(fn, [permit(by(OTHER), fn)]), /not signed by this wallet/);
    assert.throws(() => paid(fn, [ours]), /no address/);
    // The same name on Stub is not a visitor's call there.
    assert.throws(() => paidCall({ func: func(STUB, fn), auth: [mine] }, STUB, WALLET, [POOL]), /not a visitor's call/);
  }
  assert.equal(paid("collect", []), "collect");
  assert.throws(() => paid("collect", [ours]), /needs no permission/);
  for (const fn of ["accept", "withdraw", "__constructor"]) assert.throws(() => paid(fn, [mine]), /not a visitor's call/);
  // A site without a pool pays for nothing there.
  refused({ func: func(POOL, "deposit"), auth: [mine] }, /not the Stub contract/);
});
test("a call that needs no permission may not carry one", () => {
  for (const fn of ["mark_payable", "mark_closed", "withdraw"]) {
    assert.equal(paidCall({ func: func(STUB, fn), auth: [] }, STUB, WALLET).fn, fn);
  }
  refused({ func: func(STUB, "mark_payable"), auth: [ours] }, /needs no permission/);
});
test("rubbish is refused, not a crash", () => {
  for (const s of [null, {}, [], "x", { func: 1, auth: [] }, { func: "AAAA", auth: [] }, { func: func(STUB, "accept"), auth: "x" }]) {
    refused(s, /not a call/);
  }
  refused({ func: func(STUB, "accept"), auth: ["A".repeat(30_000)] }, /not a call/);
  const upload = xdr.HostFunction.hostFunctionTypeUploadContractWasm(Buffer.alloc(100)).toXdr("base64");
  refused({ func: upload, auth: [] }, /not a call/);
});

// --- making a wallet ------------------------------------------------------------
const passkey = (checker = PASSKEY_CHECKER) =>
  xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("External"), new Address(checker).toScVal(), xdr.ScVal.scvBytes(Buffer.alloc(80, 7))]);
const make = (o: { code?: string; signers?: xdr.ScVal[]; rules?: xdr.ScVal } = {}): string =>
  xdr.HostFunction.hostFunctionTypeCreateContractV2(
    new xdr.CreateContractArgsV2({
      contractIdPreimage: xdr.ContractIdPreimage.contractIdPreimageFromAddress(
        new xdr.ContractIdPreimageFromAddress({ address: sc(Keypair.random().publicKey()), salt: Buffer.alloc(32, 5) }),
      ),
      executable: xdr.ContractExecutable.contractExecutableWasm(xdr.Hash.fromXdr(Buffer.from(o.code ?? WALLET_CODE, "hex") as never)),
      constructorArgs: [xdr.ScVal.scvVec(o.signers ?? [passkey()]), o.rules ?? xdr.ScVal.scvMap([])],
    }),
  ).toXdr("base64");
const notMade = (f: string, why: RegExp, auth: string[] = []) =>
  assert.throws(() => newWallet({ func: f, auth }), (e) => e instanceof NotPaidFor && why.test(e.message));

test("a wallet with one passkey is paid for", () => {
  assert.match(newWallet({ func: make(), auth: [] }).address, /^C[A-Z2-7]{55}$/);
});
test("any other contract, signer or extra rule is refused", () => {
  notMade(make({ code: "ab".repeat(32) }), /another contract's code/);
  notMade(make({ signers: [passkey(OTHER)] }), /not a single passkey/);
  notMade(make({ signers: [passkey(), passkey()] }), /not a single passkey/);
  notMade(make({ signers: [] }), /not a single passkey/);
  notMade(make({ rules: xdr.ScVal.scvMap([new xdr.ScMapEntry({ key: new Address(OTHER).toScVal(), val: nativeToScVal(1) })]) }), /extra rules/);
  notMade(func(STUB, "accept"), /does not make a wallet/);
  notMade(make(), /no address/, [ours]);
});
test("the mark changes with the call and with the permission", () => {
  const a = markOf({ func: "a", auth: ["b"] });
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.notEqual(a, markOf({ func: "a", auth: ["c"] }));
  assert.notEqual(a, markOf({ func: "ab", auth: [] }));
});
