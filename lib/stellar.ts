// Strict-typed testnet helpers shared by the browser, the server functions, the
// scripts and the live tests. Testnet only. Never prints or logs a secret.

import {
  Account,
  Address,
  Asset,
  Contract,
  Keypair,
  Networks,
  Operation,
  Transaction,
  TransactionBuilder,
  authorizeEntry,
  nativeToScVal,
  scValToNative,
  rpc,
  xdr,
} from "@stellar/stellar-sdk";

export const NETWORK = Networks.TESTNET;
export const RPC_URL = "https://soroban-testnet.stellar.org";
export const server = new rpc.Server(RPC_URL);
/** Fee offered on top of the resource fee, in stroops of test XLM. */
const FEE = "2000000";
/** A well-formed account that is never used, for read-only simulations. */
const NOBODY = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
export const txLink = (hash: string): string =>
  `https://stellar.expert/explorer/testnet/tx/${hash}`;

export type Op = xdr.Operation;

/** One contract call, before it is turned into an operation. */
export interface Call {
  contract: string;
  fn: string;
  args: xdr.ScVal[];
}

/** Fund a testnet account. Already funded is fine. */
export async function friendbotFor(pub: string): Promise<void> {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`https://friendbot.stellar.org?addr=${pub}`).catch(() => null);
    if (r?.ok) return;
    if (await accountExists(pub)) return;
    await sleep(1500);
  }
  throw new Error("The testnet faucet did not answer. Please try again in a minute.");
}

/** Create and fund a fresh testnet account. */
export async function friendbot(): Promise<Keypair> {
  const kp = Keypair.random();
  await friendbotFor(kp.publicKey());
  return kp;
}

export async function accountExists(pub: string): Promise<boolean> {
  try {
    await server.getAccount(pub);
    return true;
  } catch {
    return false;
  }
}

export function callOp(c: Call, auth?: xdr.SorobanAuthorizationEntry[]): Op {
  return Operation.invokeContractFunction({
    contract: c.contract,
    function: c.fn,
    args: c.args,
    ...(auth ? { auth } : {}),
  });
}

function buildTx(acc: Account, ops: Op | Op[]): Transaction {
  let b = new TransactionBuilder(acc, { fee: FEE, networkPassphrase: NETWORK });
  for (const o of ([] as Op[]).concat(ops)) b = b.addOperation(o);
  return b.setTimeout(90).build();
}

export interface RealResult {
  /** True only if the transaction succeeded on the ledger. */
  ok: boolean;
  /** Empty if it never reached the ledger: then it proves nothing on-chain. */
  hash: string;
  /** Decoded diagnostics when it failed. */
  reason: string;
  /** Contract error numbers found in the diagnostics. */
  codes: number[];
  value: unknown;
  /** Close time of the ledger it was in (Unix seconds). */
  at: number;
}

/** Submit a signed transaction and wait for the ledger's verdict. */
export async function submit(tx: Transaction): Promise<RealResult> {
  const no = (hash: string, reason: string, at = 0): RealResult => ({
    ok: false,
    hash,
    reason,
    codes: codesIn(reason),
    value: undefined,
    at,
  });
  let sent = await server.sendTransaction(tx);
  for (let i = 0; i < 5 && sent.status === "TRY_AGAIN_LATER"; i++) {
    await sleep(2000);
    sent = await server.sendTransaction(tx);
  }
  if (sent.status === "ERROR" || sent.status === "TRY_AGAIN_LATER") {
    // Refused at the door: it has a hash, but it is not on the ledger.
    return no("", `${sent.status}: ${json(sent.errorResult)}`);
  }
  for (let i = 0; i < 170; i++) {
    const got = await server.getTransaction(sent.hash);
    if (got.status === "SUCCESS") {
      return {
        ok: true,
        hash: sent.hash,
        reason: "SUCCESS",
        codes: [],
        value: got.returnValue ? scValToNative(got.returnValue) : undefined,
        at: Number(got.createdAt),
      };
    }
    if (got.status === "FAILED") {
      const why = `${json(got.resultXdr)} | ${json(got.diagnosticEventsXdr)}`;
      return no(sent.hash, why, Number(got.createdAt));
    }
    await sleep(700);
  }
  return no("", `no verdict for ${sent.hash} in time`);
}

/** Build, prepare, sign, submit. Throws if it does not succeed. */
export async function send(
  source: Keypair,
  ops: Op | Op[],
  opts: { signers?: Keypair[]; soroban?: boolean } = {},
): Promise<RealResult> {
  const { signers = [source], soroban = true } = opts;
  let tx = buildTx(await server.getAccount(source.publicKey()), ops);
  if (soroban) tx = (await server.prepareTransaction(tx)) as Transaction;
  for (const s of signers) tx.sign(s);
  const r = await submit(tx);
  if (!r.ok) throw new Error(`transaction ${r.hash} failed: ${r.reason}`);
  return r;
}

export const sendCall = (source: Keypair, c: Call): Promise<RealResult> =>
  send(source, callOp(c));

/**
 * Like `sendCall`, but `authorizer` signs the contract call while `source` pays
 * and supplies the sequence number. The authorizer's own account sequence is
 * never touched, so many of these can run at once without clashing.
 */
export async function sendAuthorizedBy(
  source: Keypair,
  authorizer: Keypair,
  c: Call,
): Promise<RealResult> {
  const sim = await simulate(source.publicKey(), c);
  const until = (await server.getLatestLedger()).sequence + 60;
  const auth = await Promise.all(
    (sim.result?.auth ?? []).map((a) => authorizeEntry(a, authorizer, until, NETWORK)),
  );
  return send(source, callOp(c, auth));
}

/** Simulate a call that must succeed as things stand now. */
export async function simulate(
  source: string,
  c: Call,
): Promise<rpc.Api.SimulateTransactionSuccessResponse> {
  const sim = await server.simulateTransaction(buildTx(new Account(source, "0"), callOp(c)));
  if (!rpc.Api.isSimulationSuccess(sim)) {
    throw new Error("error" in sim ? sim.error : "simulation failed");
  }
  return sim;
}

/**
 * Put a call that WILL be refused on the real ledger.
 *
 * Normal tooling simulates first and gives up when the simulation is refused, so
 * nothing reaches the network. Here the resources come from `like`, a simulation
 * of a similar call that succeeds, and `source` signs for exactly the call that
 * is sent. The refusal is then the ledger's own.
 */
export async function forceTx(
  source: Keypair,
  c: Call,
  like: rpc.Api.SimulateTransactionSuccessResponse,
): Promise<RealResult> {
  const signedCall = new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
    rootInvocation: new xdr.SorobanAuthorizedInvocation({
      function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
        new xdr.InvokeContractArgs({
          contractAddress: new Address(c.contract).toScAddress(),
          functionName: c.fn,
          args: c.args,
        }),
      ),
      subInvocations: like.result?.auth[0]?.rootInvocation.subInvocations ?? [],
    }),
  });
  const raw = buildTx(await server.getAccount(source.publicKey()), callOp(c, [signedCall]));
  const tx = rpc.assembleTransaction(raw, like).build();
  tx.sign(source);
  return submit(tx);
}

function json(v: unknown): string {
  return (
    JSON.stringify(v, (_k, x: unknown) => (typeof x === "bigint" ? x.toString() : x)) ?? "none"
  );
}

export function codesIn(s: string): number[] {
  const found = [
    ...s.matchAll(/"error":\{"contract":(\d+)\}/g),
    ...s.matchAll(/Error\(Contract,\s*#(\d+)\)/g),
  ];
  return [...new Set(found.map((m) => Number(m[1])))];
}

/** Read-only call by simulation: fine for reads, never for signatures. */
export async function view(contract: string, fn: string, ...args: xdr.ScVal[]): Promise<unknown> {
  const sim = await simulate(NOBODY, { contract, fn, args });
  if (!sim.result) throw new Error("no simulation result");
  return scValToNative(sim.result.retval);
}

export async function balance(token: string, who: string): Promise<bigint> {
  return BigInt((await view(token, "balance", addr(who))) as bigint);
}

// --- scVal helpers ----------------------------------------------------------

export const addr = (a: string): xdr.ScVal => new Address(a).toScVal();
export const i128 = (n: bigint): xdr.ScVal => nativeToScVal(n, { type: "i128" });
export const u32 = (n: number): xdr.ScVal => nativeToScVal(n, { type: "u32" });
export const u64 = (n: number | bigint): xdr.ScVal => nativeToScVal(BigInt(n), { type: "u64" });
export const boolVal = (b: boolean): xdr.ScVal => nativeToScVal(b);

export {
  Address,
  Asset,
  Contract,
  Keypair,
  Operation,
  Transaction,
  TransactionBuilder,
  nativeToScVal,
  scValToNative,
  xdr,
};
