import type { Metadata } from "next";
import { LOCKED } from "../../lib/stuck-view";
import { HAS_STUCK } from "../../lib/pool";
import { CheckFund, CheckToken } from "./check";
import { Open } from "./open";

export const metadata: Metadata = {
  title: "Stub for issuers: open a pool for your fund",
  description: "Testnet demo. Name a fund, choose what its pool pays, and get a page where holders sell in one press.",
};

const GUIDE = "https://github.com/Non19614/stub/blob/main/docs/for-issuers.md";

export default function Page() {
  const examples = LOCKED.flatMap((t) => (t.issuer ? [{ name: `Try ${t.code}`, value: `${t.code}:${t.issuer}` }] : []));
  return (
    <>
      <h1>
        Let holders leave early.
        <br />
        Sell nothing the fund owns.
      </h1>
      <p className="lead">
        {HAS_STUCK
          ? "Open a pool for your fund. It pays holders today, and waits for you instead of them."
          : "A buyer pays them today, and waits for your fund instead of them."}
      </p>
      {HAS_STUCK && <Open />}
      <section>
        <h2>Have a real token, or a contract of your own?</h2>
      <div className="locked checks-two">
      <article>
        <h3>Can Stub sell your token?</h3>
        <p>Reads the token from Stellar mainnet now. It works for any token issued as a Stellar asset.</p>
        <CheckToken examples={examples} />
      </article>
      <article>
        <h3>Does your fund have what Stub calls?</h3>
        <p>Two functions are enough. This reads your contract&apos;s own description of itself on testnet.</p>
        <CheckFund />
      </article>
      </div>
      </section>
      <section>
        <h2>What it asks of you</h2>
        <ol className="how">
          <li>
            <b>Add two functions</b>
            <span>One says if the fund is paying now. The other takes shares and pays for them.</span>
          </li>
          <li>
            <b>Approve each sale</b>
            <span>Only if you approve your holders already. The buyer never holds your shares.</span>
          </li>
          <li>
            <b>Pay as you always do</b>
            <span>Your price, your windows and your limits stay yours.</span>
          </li>
        </ol>
        <p className="after">
          <a href={GUIDE}>Read the guide, with a working example</a>
        </p>
        <p className="small">
          None of the issuers above works with us. Stub is on testnet and is not audited. These checks read the
          functions&apos; names and types, not what they do.
        </p>
      </section>
    </>
  );
}
