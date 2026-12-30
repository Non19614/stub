// The stand-in for a real fund's issuer, for tests and the example only. A new wallet gets test
// shares, and the test issuer approves its sale. Your own app has shares and an issuer already.

import { askText, type Ask, type StepName } from "../../lib/request";
import { Keypair, NETWORK, Transaction, submit } from "../../lib/stellar";
import type { Sign } from "../stub";

export class TestHolder {
  readonly key = Keypair.random();
  readonly address = this.key.publicKey();
  private ticket = "";
  constructor(private readonly site: string) {}

  /** What a wallet does for the kit: sign, and nothing else. */
  readonly sign: Sign = async (xdr) => {
    const tx = new Transaction(xdr, NETWORK);
    tx.sign(this.key);
    return tx.toXDR();
  };

  async ask(step: StepName, sale = 0, percent = 0): Promise<Record<string, string>> {
    const request: Ask = { step, pub: this.address, sale, percent, expires: Math.floor(Date.now() / 1000) + 60 };
    const mark = this.key.sign(new TextEncoder().encode(askText(request)));
    const r = await fetch(`${this.site}/api/demo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...request, sig: btoa(String.fromCharCode(...mark)), ticket: this.ticket }),
      signal: AbortSignal.timeout(60_000),
    });
    const body = (await r.json()) as Record<string, string>;
    if (!r.ok) throw new Error(`our test issuer said: ${body.error ?? r.status}`);
    return body;
  }

  /** A wallet with 100 test shares, and the issuer's approval for the contract that will hold them. */
  async start(): Promise<void> {
    for (let i = 0; ; i++) {
      const got = await this.ask("now");
      const tx = new Transaction(got.xdr!, NETWORK);
      if (tx.operations.some((o) => o.source === this.address)) tx.sign(this.key);
      if ((await submit(tx)).ok) {
        this.ticket = got.ticket!;
        break;
      }
      if (i === 3) throw new Error("the testnet was busy. Please run this again");
    }
    await this.ask("approve");
  }
}
