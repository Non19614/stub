import type { Metadata } from "next";
import Link from "next/link";
import { Ten } from "./ten";

export const metadata: Metadata = {
  title: "Is 70% a fair price? Ten real funds",
  description: "What ten real funds said a share was worth, what they then paid, and what Stub's sellers and lenders would have ended with.",
};
const RULE = "https://github.com/Non19614/stub/blob/main/docs/measure/ten-funds.md";

export default function Page() {
  return (
    <>
      <h1>
        Is 70% a fair price?
        <br />
        For lenders, no.
      </h1>
      <p className="lead">Ten real funds sold everything and paid their holders back. On our pool&apos;s terms, its lenders would have lost money.</p>
      <Ten />
      <section>
        <h2>How we tested it</h2>
        <div className="locked">
          <article>
            <h3>The rule came first</h3>
            <p>
              Before looking at a fund we wrote down which ones count, and what would be a fail: lenders losing on more than one in four, or losing in
              all. Both happened.
            </p>
            <p>
              The first window was plans approved from 2009 to 2022. There, 70% passes. The search also found two funds from 2023 that paid almost
              nothing, so we widened it. Leaving them out would have flattered us.
            </p>
            <p className="small links">
              <a href={RULE}>The rule, and what was left out</a>
            </p>
          </article>
          <article>
            <h3>What it cannot tell you</h3>
            <p>Ten funds are few. All of them owned buildings, not loans, and we did not find every fund that fits.</p>
            <p>No such sale happened. Each is assumed on the day the fund stated its value, at the same size, before interest.</p>
            <p>A lower price that works on these ten was found by looking at these ten. It may not work on the next.</p>
          </article>
        </div>
      </section>
      <section>
        <h2>So who sets the price?</h2>
        <p className="intro">Whoever opens the pool. An issuer knows its fund better than one number for all of them does.</p>
        <p className="links">
          <Link href="/issuers">Open a pool on your own terms</Link>
          <Link href="/real-case">One of these funds, replayed payment by payment</Link>
        </p>
      </section>
    </>
  );
}
