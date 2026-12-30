// Stub for your own app: one file, four calls. Stellar testnet.
//
//   price(shares)    what the pool pays for them now
//   sell(...)        lock the shares and be paid, in one transaction
//   collect(...)     when the fund pays: the lenders are repaid, and the seller gets the stub
//   lend(...)        put cash in the pool
//
// Copy this file. It needs only @stellar/stellar-sdk, and talks to the contracts, not to our server.
// It never sees a key: you pass `sign`, which gets a transaction and returns it signed.

import { Address, BASE_FEE, Contract, Networks, TransactionBuilder, nativeToScVal, rpc, scValToNative, type xdr } from "@stellar/stellar-sdk";

/** Gets a transaction as XDR and returns it signed, as XDR: your wallet's own "sign transaction". */
export type Sign = (xdr: string) => Promise<string>;
export interface Settings {
  /** The pool that buys, and the Stub contract that it uses. */
  pool: string;
  stub: string;
  rpcUrl?: string;
  network?: string;
}
/** The live test pools: the same fund, two prices. */
const STUB = "CB777YQ2DGYLXSJ577PN43AA6X2QGOWXWHULQYXCXJDHHZ23F2BORASD";
export const PAYS_70: Settings = { stub: STUB, pool: "CBBW4LUY3FWCZZWIWVGHRMAWROOPTX4RYXL4Z27T2SGOD4RPRQOHKBNM" };
export const PAYS_60: Settings = { stub: STUB, pool: "CCRSFWXHOULF6QTMAWCAVSALEDAHIL2Q6PWC4EVRR72P3AFD3FNMFJBL" };

/** Shares and cash have seven decimals. */
export const UNIT = 10_000_000n;
const who = (a: string): xdr.ScVal => new Address(a).toScVal();
const amount = (n: bigint): xdr.ScVal => nativeToScVal(n, { type: "i128" });
const number = (n: number): xdr.ScVal => nativeToScVal(n, { type: "u32" });

/** What the pool's refusals mean. After any of them, nothing has moved. */
const REFUSED: Record<number, string> = {
  102: "that is too little",
  103: "the pool pays less than you agreed to",
  104: "that is more than the pool puts into one sale now",
  107: "the fund is not paying for these shares yet",
  109: "the fund has not said for a while what a share is worth",
};
const refusal = (said: string): Error => {
  const code = Number(/Error\(Contract, #(\d+)\)/.exec(said)?.[1]);
  return new Error(REFUSED[code] ?? `Stellar refused it: ${said.slice(0, 300)}`);
};

export function connect({ pool, stub, rpcUrl = "https://soroban-testnet.stellar.org", network = Networks.TESTNET }: Settings) {
  const server = new rpc.Server(rpcUrl);

  async function build(from: string, contract: string, fn: string, args: xdr.ScVal[]) {
    const tx = new TransactionBuilder(await server.getAccount(from), { fee: BASE_FEE, networkPassphrase: network })
      .addOperation(new Contract(contract).call(fn, ...args))
      .setTimeout(120)
      .build();
    const sim = await server.simulateTransaction(tx);
    if (!rpc.Api.isSimulationSuccess(sim)) throw refusal("error" in sim ? sim.error : "no answer");
    return { tx, sim };
  }
  /** Ask a contract something. It costs nothing, and `from` can be any account that exists. */
  async function read(from: string, contract: string, fn: string, ...args: xdr.ScVal[]): Promise<unknown> {
    const { sim } = await build(from, contract, fn, args);
    return sim.result ? scValToNative(sim.result.retval) : undefined;
  }
  async function send(from: string, sign: Sign, contract: string, fn: string, ...args: xdr.ScVal[]): Promise<{ hash: string; value: unknown }> {
    const { tx, sim } = await build(from, contract, fn, args);
    // The ledger moves on before this lands, so leave some room. What is not used is given back.
    const { instructions, diskReadBytes, writeBytes } = sim.transactionData.build().resources;
    sim.transactionData.setResources(Math.ceil(Number(instructions) * 1.15), Number(diskReadBytes), Number(writeBytes) + 1_000);
    const fee = (BigInt(sim.minResourceFee) * 2n).toString();
    sim.transactionData.setResourceFee(fee);
    sim.minResourceFee = fee;
    const signed = TransactionBuilder.fromXDR(await sign(rpc.assembleTransaction(tx, sim).build().toXDR()), network);
    const sent = await server.sendTransaction(signed);
    if (sent.status !== "PENDING" && sent.status !== "DUPLICATE") throw new Error(`Stellar did not take it (${sent.status}). Nothing moved`);
    const done = await server.pollTransaction(sent.hash, { attempts: 60 });
    if (done.status === rpc.Api.GetTransactionStatus.NOT_FOUND) throw new Error(`No answer yet. Look up ${sent.hash} before you try again`);
    // Two people who sell in the same second: the second is refused, and can sell again.
    if (done.status !== rpc.Api.GetTransactionStatus.SUCCESS) throw new Error(`Refused on the ledger, so nothing moved. Try again: ${sent.hash}`);
    return { hash: sent.hash, value: done.returnValue ? scValToNative(done.returnValue) : undefined };
  }

  return {
    /** The cash that the pool pays for this many shares now. */
    price: async (shares: bigint, from: string): Promise<bigint> => BigInt((await read(from, pool, "quote", amount(shares))) as bigint),

    /**
     * The contract that will hold this seller's next sale. If the shares are regulated, their
     * issuer has to approve it before `sell`, as they would any other holder.
     */
    nextHolder: async (seller: string): Promise<string> => String(await read(seller, stub, "next_holder", who(seller))),

    /** Lock the shares and be paid at least `atLeast`, in one transaction. The seller keeps the stub. */
    async sell(o: { seller: string; shares: bigint; atLeast: bigint; sign: Sign }): Promise<{ sale: number; cash: bigint; hash: string }> {
      const close = BigInt(Math.floor(Date.now() / 1000) + 3_600);
      const { hash, value } = await send(o.seller, o.sign, pool, "sell_now", who(o.seller), amount(o.shares), amount(o.atLeast), nativeToScVal(close, { type: "u64" }));
      const [sale, cash] = value as [number, bigint];
      return { sale, cash, hash };
    },

    /**
     * When the fund pays. Two transactions, and anyone may send them: the pool is repaid first,
     * then all that Stub holds for the stub's owner goes to them, whoever sends it.
     */
    async collect(o: { sale: number; from: string; sign: Sign }): Promise<{ stub: bigint; owner: string; hashes: string[] }> {
      const paid = await send(o.from, o.sign, pool, "collect", number(o.sale));
      const sale = (await read(o.from, stub, "sale", number(o.sale))) as { stub: string; t: { cash: string } };
      const got = await send(o.from, o.sign, stub, "withdraw", who(sale.t.cash), who(sale.stub));
      return { stub: BigInt(got.value as bigint), owner: sale.stub, hashes: [paid.hash, got.hash] };
    },

    /** Put cash in, at least 1 USDC. It is lent out in Blend until somebody sells. */
    async lend(o: { lender: string; cash: bigint; sign: Sign }): Promise<{ units: bigint; hash: string }> {
      const { hash, value } = await send(o.lender, o.sign, pool, "deposit", who(o.lender), amount(o.cash));
      return { units: BigInt(value as bigint), hash };
    },
  };
}
