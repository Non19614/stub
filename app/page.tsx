import Link from "next/link";
import { BID_RULES } from "../lib/demo";
import { M2 } from "../lib/m2";
import { Sell } from "./sell";


const SOURCES = {
  asked:
    "https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/",
  refused:
    "https://www.fa-mag.com/news/private-credit-investors-prefer-to-be-trapped-than-take-26--loss-88258.html",
};

export default function Page() {
  return (
    <Sell>
      <section className="problem">
        <h2>Investors asked for $15.6 billion back. They got $5.9 billion.</h2>
        <div className="facts">
          <p>
            That was private-credit funds in the second quarter of 2026.{" "}
            <a href={SOURCES.asked}>Source: investingLive</a>
          </p>
          <p>
            One firm offered cash for up to $90 million of shares, at an average 26% discount. It
            drew less than $5 million of orders. <a href={SOURCES.refused}>Source: Financial Advisor</a>
          </p>
        </div>
        <p className="small">Most of these funds are not on Stellar. This is a demo, not a fix for them.</p>
        <p className="links more">
          <Link href="/stuck">Who is stuck on Stellar</Link>
          <Link href="/real-case">What really happened to one fund</Link>
        </p>
      </section>
      <section>
        <h2>How it works</h2>
        <ol className="how">
          <li>
            <b>Lock your shares</b>
            <span>Buyers bid cash for them.{M2 && ` ${BID_RULES.raise}`}</span>
          </li>
          <li>
            <b>Take the best offer</b>
            <span>You get the cash and keep the stub.{M2 && ` ${BID_RULES.day}`}</span>
          </li>
          <li>
            <b>The fund pays</b>
            <span>The buyer is repaid first. You split the rest in half.</span>
            {M2 && <span className="small">{BID_RULES.lost}</span>}
          </li>
        </ol>
      </section>
    </Sell>
  );
}
