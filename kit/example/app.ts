// An app that is not Stub, with a button that sells through Stub. Everything it needs from us is
// in ../stub.ts. The test holder stands in for your user's wallet and for the fund's issuer.

import { PAYS_70, UNIT, connect } from "../stub";
import { TestHolder } from "./test-holder";

const stub = connect(PAYS_70);
const holder = new TestHolder(""); // serve.ts passes its requests on to our test issuer
const SHARES = 10n * UNIT;

const part = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const button = part<HTMLButtonElement>("go");
const usdc = (n: bigint): string => `${(Number(n) / Number(UNIT)).toFixed(2)} USDC`;
const say = (text: string, hash = ""): void => {
  part("said").textContent = text;
  if (!hash) return;
  const a = document.createElement("a");
  a.href = `https://stellar.expert/explorer/testnet/tx/${hash}`;
  a.textContent = "See the transaction";
  part("said").append(" ", a);
};
/** Do one thing, with the button off until it is done. */
async function press(doing: string, work: () => Promise<void>): Promise<void> {
  button.disabled = true;
  say(doing);
  try {
    await work();
  } catch (e) {
    say(e instanceof Error ? e.message : String(e));
  }
  button.disabled = false;
}

async function sell(): Promise<void> {
  const atLeast = await stub.price(SHARES, holder.address);
  const sold = await stub.sell({ seller: holder.address, shares: SHARES, atLeast, sign: holder.sign });
  part("shares").textContent = "0.00, and a stub";
  part("cash").textContent = usdc(sold.cash);
  say("Sold. The cash is in the wallet.", sold.hash);
  button.textContent = "The fund pays 100%: collect my stub";
  button.onclick = () =>
    void press("Collecting, about 15 seconds", async () => {
      await holder.ask("open", sold.sale, 100); // our test fund. A real one pays when it pays
      const paid = await stub.collect({ sale: sold.sale, from: holder.address, sign: holder.sign });
      part("shares").textContent = "0.00";
      part("cash").textContent = usdc(sold.cash + paid.stub);
      say(`The stub paid ${usdc(paid.stub)}.`, paid.hashes[1]);
      button.hidden = true;
    });
}

await press("Making a test wallet with test shares, about 10 seconds", async () => {
  await holder.start();
  part("price").textContent = usdc(await stub.price(SHARES, holder.address));
  button.onclick = () => void press("Selling, about 5 seconds", sell);
  say("Ready.");
});
