// Strict-typed testnet helpers shared by the browser, the server functions, the
// scripts and the live tests. Testnet only. Never prints or logs a secret.

import {
  Account,
  Address,
  Asset,
  Contract,
  Keypair,
  Networks,
  StrKey,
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
/** A dropped connection must end, not wait for ever. */
export const server = new rpc.Server(RPC_URL, { timeout: 12_000 });
/** Fee offered on top of the resource fee, in stroops of test XLM. */
const FEE = "2000000";
/** A well-formed account that is never used, for read-only simulations. */
const NOBODY = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
/** A hash that begins with 0x is from Arc. */
export const txLink = (hash: string): string =>
  hash.startsWith("0x")
    ? `https://explorer.testnet.arc.io/tx/${hash}`
    : `https://stellar.expert/explorer/testnet/tx/${hash}`;

/**
 * Try again when the network drops, or the testnet is too busy to answer, never
 * when it gives a real answer. Its own errors arrive as plain objects, and an empty
 * reply makes the SDK say "Cannot convert undefined or null to object".
 */
export async function patient<T>(ask: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await ask();
    } catch (e) {
      const text = e instanceof Error ? `${e.name} ${e.message}` : json(e);
      const dropped =
        /fetch|network|timed? ?out|abort|socket|ECONN|ENOTFOUND|EAI_AGAIN|terminated|load failed|status(?: code)? (?:429|5\d\d)|retry later|queue full|undefined or null to object/i;
      if (i >= 4 || !dropped.test(text)) throw e instanceof Error ? e : new Error(text);
      await sleep(500 * (i + 1));
    }
  }
}
export const getAccount = (pub: string): Promise<Account> => patient(() => server.getAccount(pub));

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

/** The accounts that exist, with their XLM. Up to 200 in one request. */
export async function accountsOf(pubs: string[]): Promise<Map<string, { xlm: number }>> {
  const keys = pubs.map((p) =>
    xdr.LedgerKey.account(
      new xdr.LedgerKeyAccount({ accountId: Keypair.fromPublicKey(p).xdrPublicKey() }),
    ),
  );
  const names = new Map(keys.map((k, i) => [k.toXDR("base64"), pubs[i]!]));
  const { entries } = await patient(() => server.getLedgerEntries(...keys));
  const found = new Map<string, { xlm: number }>();
  for (const e of entries) {
    const pub = names.get(e.key.toXDR("base64"));
    if (pub && e.val.type === "account") {
      found.set(pub, { xlm: Number(e.val.account.balance) / 1e7 });
    }
  }
  return found;
}
export const accountExists = async (pub: string): Promise<boolean> =>
  (await accountsOf([pub])).has(pub);

/** `actor` authorises the call when it is not the account sending the transaction. */
export function callOp(c: Call, auth?: xdr.SorobanAuthorizationEntry[], actor?: string): Op {
  return Operation.invokeContractFunction({
    contract: c.contract,
    function: c.fn,
    args: c.args,
    ...(auth ? { auth } : {}),
    ...(actor ? { source: actor } : {}),
  });
}

function buildTx(acc: Account, ops: Op | Op[], footprint?: xdr.SorobanTransactionData): Transaction {
  let b = new TransactionBuilder(acc, { fee: FEE, networkPassphrase: NETWORK });
  for (const o of ([] as Op[]).concat(ops)) b = b.addOperation(o);
  if (footprint) b = b.setSorobanData(footprint);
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

async function numberUsed(tx: Transaction): Promise<boolean> {
  const now = await getAccount(tx.source).catch(() => null);
  return now !== null && BigInt(now.sequenceNumber()) >= BigInt(tx.sequence);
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
  // Sending the same transaction twice is safe: the second is a duplicate.
  let sent = await patient(() => server.sendTransaction(tx));
  for (let i = 0; i < 5 && sent.status === "TRY_AGAIN_LATER"; i++) {
    await sleep(2000);
    sent = await patient(() => server.sendTransaction(tx));
  }
  if (sent.status === "ERROR" || sent.status === "TRY_AGAIN_LATER") {
    // Refused at the door: it has a hash, but it is not on the ledger.
    return no("", `${sent.status}: ${json(sent.errorResult)}`);
  }
  for (let i = 0; i < 170; i++) {
    const got = await patient(() => server.getTransaction(sent.hash));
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
    // Lost: another transaction from the same account used this number first.
    if (i % 5 === 4 && got.status === "NOT_FOUND" && (await numberUsed(tx))) {
      const last = await patient(() => server.getTransaction(sent.hash));
      if (last.status === "NOT_FOUND") return no("", "replaced by another transaction");
    }
    await sleep(700);
  }
  return no("", `no verdict for ${sent.hash} in time`);
}

let seen = { at: 0, ledger: 0 };
/** A recent ledger number, at most ten minutes old: near enough for an end date. */
async function recentLedger(): Promise<number> {
  if (Date.now() - seen.at > 600_000) {
    seen = { at: Date.now(), ledger: (await patient(() => server.getLatestLedger())).sequence };
  }
  return seen.ledger;
}

/**
 * `signer`'s permission for one call, usable ONCE. The ledger refuses a number it
 * has already seen until `until`, whoever sends it and from whichever server.
 */
export async function permitOnce(
  signer: Keypair,
  c: Call,
  number: bigint,
  ledgers: number,
): Promise<xdr.SorobanAuthorizationEntry> {
  const entry = new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(
      new xdr.SorobanAddressCredentials({
        address: new Address(signer.publicKey()).toScAddress(),
        nonce: number,
        signatureExpirationLedger: 0,
        signature: xdr.ScVal.scvVoid(),
      }),
    ),
    rootInvocation: new xdr.SorobanAuthorizedInvocation({
      function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
        new xdr.InvokeContractArgs({
          contractAddress: new Address(c.contract).toScAddress(),
          functionName: c.fn,
          args: c.args,
        }),
      ),
      subInvocations: [],
    }),
  });
  return authorizeEntry(entry, signer, (await recentLedger()) + ledgers, NETWORK);
}

/**
 * Sign with those of `keys` that this transaction needs, and no others: the network
 * refuses a signature that nothing asked for.
 */
export function signNeeded(tx: Transaction, keys: Keypair[]): void {
  const needed = new Set([tx.source, ...tx.operations.map((o) => o.source ?? tx.source)]);
  for (const k of keys) if (needed.delete(k.publicKey())) tx.sign(k);
}

/** Simulation is sometimes a little short, so allow 15% more, and more bytes. */
async function prepareWithRoom(tx: Transaction): Promise<Transaction> {
  const sim = await patient(() => server.simulateTransaction(tx));
  if (!rpc.Api.isSimulationSuccess(sim)) {
    throw new Error("error" in sim ? sim.error : "simulation failed");
  }
  const used = sim.transactionData.build().resources;
  sim.transactionData.setResources(
    Math.ceil(Number(used.instructions) * 1.15),
    Number(used.diskReadBytes),
    Number(used.writeBytes) + 1000,
  );
  const fee = (BigInt(sim.minResourceFee) * 2n).toString(); // mostly refunded
  sim.transactionData.setResourceFee(fee);
  sim.minResourceFee = fee;
  return rpc.assembleTransaction(tx, sim).build();
}

/** Build, prepare, sign, submit. Throws if it does not succeed. */
export async function send(
  source: Keypair,
  ops: Op | Op[],
  opts: { signers?: Keypair[]; soroban?: boolean; room?: boolean; footprint?: xdr.SorobanTransactionData } = {},
): Promise<RealResult> {
  const { signers = [source], soroban = true, room = false } = opts;
  let tx = buildTx(await getAccount(source.publicKey()), ops, opts.footprint);
  if (soroban && room) tx = await prepareWithRoom(tx);
  else if (soroban) tx = await patient(() => server.prepareTransaction(tx));
  for (const s of signers) tx.sign(s);
  const r = await submit(tx);
  if (!r.ok) throw new Error(`transaction ${r.hash} failed: ${r.reason}`);
  return r;
}

/**
 * List a sale when others may be listing in the same moment. A transaction may
 * only touch storage it named beforehand, and the sale number is not known until
 * it runs, so this names the next few sale numbers as well.
 */
export async function sendList(
  source: Keypair,
  c: Call,
  spare = 15,
  /** The same call, with somebody else's permission already in it. */
  op: Op = callOp(c),
): Promise<RealResult> {
  const r = await tryList(source, c.contract, op, spare);
  // Refused on the ledger means nothing moved, so it is safe to list again.
  const last = r.ok || !r.hash ? r : await tryList(source, c.contract, op, spare);
  if (!last.ok) throw new Error(`transaction ${last.hash} failed: ${last.reason}`);
  return last;
}

async function tryList(
  source: Keypair,
  contract: string,
  op: Op,
  spare: number,
): Promise<RealResult> {
  const [account, sim] = await Promise.all([
    getAccount(source.publicKey()),
    simulateOp(source.publicKey(), op),
  ]);
  const next = Number(scValToNative(sim.result!.retval));
  const slots = Array.from({ length: spare }, (_, i) =>
    xdr.LedgerKey.contractData(
      new xdr.LedgerKeyContractData({
        contract: new Address(contract).toScAddress(),
        key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Sale"), u32(next + 1 + i)]),
        durability: xdr.ContractDataDurability.persistent,
      }),
    ),
  );
  sim.transactionData.appendFootprint([], slots);
  // Loading them costs a little more than the simulation measured, and a named
  // sale that lands first is counted again in full (1,000 bytes and 169,000 instructions on testnet).
  const used = sim.transactionData.build().resources;
  const more = (n: number): number => Math.ceil(Number(n) * 1.5);
  sim.transactionData.setResources(
    more(used.instructions) + spare * 200_000,
    more(used.diskReadBytes),
    more(used.writeBytes) + spare * 1500,
  );
  // Every named slot adds to the fee; what is not used is mostly refunded.
  const fee = (BigInt(sim.minResourceFee) * 6n).toString();
  sim.transactionData.setResourceFee(fee);
  sim.minResourceFee = fee;
  const tx = rpc.assembleTransaction(buildTx(account, op), sim).build();
  tx.sign(source);
  return submit(tx);
}

export const sendCall = (source: Keypair, c: Call, room = false): Promise<RealResult> =>
  send(source, callOp(c), { room });

/** Simulate a call that must succeed as things stand now. */
export const simulate = (
  source: string,
  c: Call,
): Promise<rpc.Api.SimulateTransactionSuccessResponse> => simulateOp(source, callOp(c));
export async function simulateOp(
  source: string,
  op: Op,
): Promise<rpc.Api.SimulateTransactionSuccessResponse> {
  const sim = await patient(() =>
    server.simulateTransaction(buildTx(new Account(source, "0"), op)),
  );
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
  // `like` is only similar, so leave room for the call to reach its refusal.
  const used = like.transactionData.build().resources;
  like.transactionData.setResources(
    Number(used.instructions) * 3 + 2_000_000,
    Number(used.diskReadBytes) * 3,
    Number(used.writeBytes) * 3,
  );
  const fee = (BigInt(like.minResourceFee) * 4n).toString();
  like.transactionData.setResourceFee(fee);
  like.minResourceFee = fee;
  const raw = buildTx(await getAccount(source.publicKey()), callOp(c, [signedCall]));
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

/**
 * A bid was refused with 13. In `bid` that is never the Stub contract's own number: it is
 * the cash token saying "this wallet has no trustline", which for a wallet made seconds
 * ago means that the testnet computer that answered is a little behind.
 */
export const bidTooSoon = (e: unknown): boolean => e instanceof Error && codesIn(e.message).includes(13);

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
  StrKey,
  Transaction,
  TransactionBuilder,
  nativeToScVal,
  scValToNative,
  xdr,
};
