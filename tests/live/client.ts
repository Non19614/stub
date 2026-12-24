// A visitor without a browser: signs requests the way the page does.

import { askText, type Ask, type StepName } from "../../lib/request";
import { Keypair, NETWORK, Transaction, submit, type RealResult } from "../../lib/stellar";

export interface Answer {
  status: number;
  body: Record<string, string>;
}
export class Visitor {
  readonly key = Keypair.random();
  ticket = "";
  constructor(
    readonly url: string,
    /** Only a local server believes this; Vercel writes the header itself. */
    readonly ip = "",
  ) {}
  async ask(step: StepName, sale = 0, percent = 0, life = 60): Promise<Answer> {
    const expires = Math.floor(Date.now() / 1000) + life;
    const request: Ask = { step, pub: this.key.publicKey(), sale, percent, expires };
    const sig = Buffer.from(this.key.sign(Buffer.from(askText(request)))).toString("base64");
    const r = await fetch(`${this.url}/api/demo`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(this.ip ? { "x-forwarded-for": this.ip } : {}),
      },
      body: JSON.stringify({ ...request, sig, ticket: this.ticket }),
    });
    return { status: r.status, body: (await r.json()) as Record<string, string> };
  }
  /** Get an account and 100 test shares. */
  async start(): Promise<{ answer: Answer; result: RealResult | null }> {
    const answer = await this.ask("prepare");
    if (answer.status !== 200) return { answer, result: null };
    const tx = new Transaction(answer.body.xdr!, NETWORK);
    tx.sign(this.key);
    const result = await submit(tx);
    if (result.ok) this.ticket = answer.body.ticket!;
    return { answer, result };
  }
}
