// The kit's calls on Stellar testnet, one after another, with real transactions. The results are
// read again from the ledger by the site's own code, which shares nothing with the kit.
//
// Run: npm run test:kit

import live from "../../deployment.json";
import { TestHolder } from "../../kit/example/test-holder";
import { PAYS_60, PAYS_70, UNIT, connect } from "../../kit/stub";
import { readSale } from "../../lib/calls";
import { BLEND_USDC, LOWER, STUCK, readUnits } from "../../lib/pool";
import { balance } from "../../lib/stellar";

const SITE = process.argv[2] ?? "https://stub-puce.vercel.app";
let bad = 0;
const check = (ok: boolean, what: string): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok    " : "FAILED"} ${what}`);
};
const cash = (who: string): Promise<bigint> => balance(BLEND_USDC, who);
const SHARES = 10n * UNIT;

async function main(): Promise<void> {
  check(PAYS_70.pool === STUCK.pool && PAYS_60.pool === LOWER.pool && PAYS_70.stub === live.stub, "the kit names the live contracts");
  const [stub, lower, seller, stranger, lender] = [connect(PAYS_70), connect(PAYS_60), new TestHolder(SITE), new TestHolder(SITE), new TestHolder(SITE)];
  await Promise.all([seller.start(), stranger.start(), lender.start()]);

  const price = await stub.price(SHARES, seller.address);
  check(price === 7n * UNIT && (await lower.price(SHARES, seller.address)) === 6n * UNIT, "price: 7.00 from one pool and 6.00 from the other");

  const refused = await stub.sell({ seller: seller.address, shares: SHARES, atLeast: price + 1n, sign: seller.sign }).then(() => "", (e: Error) => e.message);
  check(refused === "the pool pays less than you agreed to" && (await cash(seller.address)) === 0n, "sell: refused in plain words if the price is below what you accept");

  const sold = await stub.sell({ seller: seller.address, shares: SHARES, atLeast: price, sign: seller.sign });
  const sale = await readSale(live.stub, sold.sale);
  check(sold.cash === price && (await cash(seller.address)) === price, `sell: paid 7.00, sale ${sold.sale}, ${sold.hash}`);
  check(sale?.stub === seller.address && sale.claim === PAYS_70.pool, "sell: the seller owns the stub, and the pool owns the claim");

  const early = await stub.collect({ sale: sold.sale, from: stranger.address, sign: stranger.sign }).then(() => "", (e: Error) => e.message);
  check(early === "the fund is not paying for these shares yet", "collect: refused in plain words before the fund pays");

  await seller.ask("open", sold.sale, 100);
  const paid = await stub.collect({ sale: sold.sale, from: stranger.address, sign: stranger.sign });
  check(paid.owner === seller.address && paid.stub > (149n * UNIT) / 100n && (await cash(seller.address)) === price + paid.stub, "collect: a stranger sends it, and the stub is paid to its owner");
  check((await cash(stranger.address)) === 0n, "collect: the stranger gets nothing");

  await lender.ask("gift");
  const lent = await lower.lend({ lender: lender.address, cash: 10n * UNIT, sign: lender.sign });
  check(lent.units > 0n && (await readUnits(LOWER, lender.address)) === lent.units && (await cash(lender.address)) === 0n, `lend: 10.00 is in the 60% pool, ${lent.hash}`);

  console.log(bad ? `FAILED: ${bad}` : "PASS: the kit sells, collects and lends on testnet");
  process.exit(bad ? 1 : 0);
}
void main();
