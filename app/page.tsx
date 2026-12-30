import type { Metadata } from "next";
import Link from "next/link";
import "./home.css";
import { money } from "../lib/demo";
import { ALL, CAREFUL, made, percent, sumOf } from "../lib/funds";
import { HAS_POOL, OFFERS, HAS_STUCK, cashNow } from "../lib/pool";
import { Count, Seen } from "./seen";
import { Two } from "./two";

export const metadata: Metadata = {
  title: "Stub: stuck in a fund? Get cash today",
  description: "Sell locked fund shares for cash now, and keep a share of what the fund pays later. Live on Stellar testnet.",
};

/** What the first offer pays for 10 shares. */
const CASH = OFFERS[0] ? money(cashNow(OFFERS[0])) : "";
/** A copy of the site without the lenders' pool still sells to bidders. */
const SELL = HAS_POOL ? "/now" : "/sell";
const SOURCE = "https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/";
const VALTS = "https://www.victoryparkcapital.com/article/victory-park-capital-and-tradable-launch-valts-tokenizing-access-to-asset-backed-credit/";
const VALTS_OFFER = "https://www.sec.gov/Archives/edgar/data/2066579/000121390026125327/ea0313754-01_n23c3a.htm";
const TESTS = "https://github.com/Non19614/stub/blob/main/docs/details.md#how-it-was-tested";

/** Our own pool's terms, on every real fund we tested. */
const OURS = { pay: 70, share: 50 };
const LOW = { pay: 60, share: 50 };
const TESTED = sumOf(ALL, OURS);

/** A sale of 10 shares when the fund pays all it said, before interest, like the two cards below. */
const HANGING = [
  { x: -305, y: 236, look: "ink", big: "7.00", small: "cash today" },
  { x: 0, y: 150, look: "blue", big: "+1.50", small: "your stub" },
  { x: 305, y: 240, look: "white", big: "10.00", small: "fund's value" },
  { x: -446, y: 408, look: "white", big: "10", small: "shares" },
  { x: 446, y: 398, look: "lime", big: "70%", small: "at once" },
  { x: -376, y: 588, look: "pale", big: "100%", small: "fund paid" },
  { x: 376, y: 586, look: "ink", big: "8.50", small: "to lenders" },
] as const;

function Hanging() {
  return (
    <div className="strings" aria-hidden="true">
      {HANGING.map((t, i) => (
        <div key={t.x} className="string" style={{ "--x": `${t.x}px`, "--y": `${t.y}px`, "--n": i } as React.CSSProperties}>
          <div className="tag" data-look={t.look}>
            <b>{t.big}</b>
            <span>{t.small}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Row = ({ name, value, look }: { name: string; value: string; look?: string }) => (
  <li data-look={look}>
    <span>{name}</span>
    <b>{value}</b>
  </li>
);

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <Hanging />
        <p className="pair">
          <span className="chip">
            Live <i />
          </span>
          <span className="label-chip">On Stellar testnet, with test money</span>
        </p>
        <h1>
          Stuck in a fund?
          <br />
          <em>Get cash today.</em>
        </h1>
        <p className="sub">Sell your locked shares now, and keep a share of what the fund pays later.</p>
        <p className="choose">
          <Link className="pill dark" href={SELL}>
            {HAS_POOL ? "Sell in one press" : "Sell 100 test shares"}
          </Link>
          <Link className="pill light" href="#how">
            See how it works <Arrow />
          </Link>
        </p>
        <p className="note">{HAS_POOL ? "Paid in about 15 seconds." : "About a minute."} No wallet, no sign-up.</p>
      </section>

      {HAS_STUCK && (
        <section className="side">
          <h2>Same fund. Same 10 shares.</h2>
          <p className="sub">The fund says they are worth 10.00, and lets nobody out. You decide what it pays in the end.</p>
          <Two>
            <p className="choose">
              <Link className="pill dark" href={SELL}>
                Do it for real, on testnet
              </Link>
              <Link className="pill light" href="/ten-funds">
                What 23 real funds paid <Arrow />
              </Link>
            </p>
          </Two>
        </section>
      )}

      <Seen className="statement">
        <h2>
          Investors asked private-credit funds for <mark>$<Count to={15.6} digits={1} /> billion</mark> back. They got <mark>$<Count to={5.9} digits={1} /> billion</mark>.
        </h2>
        <div className="asked" role="img" aria-label="5.9 of 15.6 billion dollars was paid">
          <span style={{ width: `${(5.9 / 15.6) * 100}%` }}>Paid</span>
          <span>Not paid</span>
        </div>
        <p>
          Second quarter of 2026. <a href={SOURCE}>Source: investingLive</a>
        </p>
      </Seen>

      {HAS_POOL && (
        <Seen className="press" id="how">
          <h2>One press. One transaction.</h2>
          <p className="sub">Nobody has to be there to buy. A pool of lenders is, and its cash earns in Blend until you need it.</p>
          <ol className="chain">
            <li>
              <b>Your shares</b>
              <span>10 locked, in a contract of their own</span>
            </li>
            <li>
              <b>Blend</b>
              <span>pays the pool its {CASH} USDC back</span>
            </li>
            <li>
              <b>The pool</b>
              <span>buys your shares</span>
            </li>
            <li>
              <b>You</b>
              <span>have {CASH} USDC, and a stub</span>
            </li>
          </ol>
          <p className="choose">
            <Link className="pill dark" href={SELL}>
              Sell in one press
            </Link>
            <Link className="pill light" href="/lend">
              Be a lender <Arrow />
            </Link>
          </p>
        </Seen>
      )}

      <Seen className="who">
        <div className="split">
          <h2>
            Who would use
            <br />
            this first?
          </h2>
          <p className="sub">People who hold a fund like VALTS: private credit, launched in October 2026, with Stellar as its first network.</p>
        </div>
        <ul className="asks">
          <li>
            <h3>Can&apos;t they just leave?</h3>
            <p>
              Not all at once. The fund that VALTS invests in <a href={VALTS_OFFER}>offered to buy back up to 5% of its shares</a> in the last quarter of 2026. If more people ask, each may get only a part.
            </p>
            <p>
              VALTS plans to let people out every quarter, and many may be happy to wait. Stub is for those who can&apos;t, or who get only a part. They could ask for more than 70% <Link href="/market">on the Market</Link>.
            </p>
          </li>
          <li>
            <h3>Why would anyone lend?</h3>
            <p>
              The cash earns in Blend while it waits, then buys at a discount. <Link href="/lend">What lenders made on 23 real funds</Link>, and where they lost.
            </p>
          </li>
          <li>
            <h3>Isn&apos;t that an exit pool?</h3>
            <p>Exit pools work when the fund pays on time. Stub is for when it won&apos;t, and you keep a share of what comes later.</p>
          </li>
        </ul>
        <p className="proof">
          <a href={VALTS}>The launch of VALTS</a>
          <span>They don&apos;t work with us, and would have to approve Stub&apos;s contracts first. We haven&apos;t found the token on Stellar yet.</span>
        </p>
      </Seen>

      <Seen className="suite">
        <div className="split">
          <h2>
            More ways
            <br />
            to use Stub.
          </h2>
          <p className="sub">Take bids, buy, open a pool for a fund of your own, or attack the contract. All of it runs on Stellar.</p>
        </div>
        <div className="bento">
          <Link className="tile wide" href="/market">
            <h3>Market</h3>
            <p>Set your own terms, send the link, take the best bid.</p>
            <div className="bids">
              <span data-look="ink">From 60.00</span>
              <span>Buyer 1: 61.50</span>
              <span data-look="blue">Buyer 2: 82.25</span>
              <span data-look="lime">Accepted</span>
            </div>
          </Link>
          <Link className="tile tall" href="/market">
            <h3>A fund that pays slowly</h3>
            <p>It lets out 40 shares a quarter. You have your cash. The buyer waits.</p>
            <div className="bars" role="img" aria-label="Three quarters pay 40, 40 and 20. The buyer is repaid first, and the stub is paid from the last.">
              <div style={{ "--h": 1 } as React.CSSProperties}>
                <b>40</b>
                <i />
                <small>1st</small>
              </div>
              <div style={{ "--h": 1 } as React.CSSProperties}>
                <b>40</b>
                <i />
                <small>2nd</small>
              </div>
              <div style={{ "--h": 0.5 } as React.CSSProperties} data-split>
                <b>20</b>
                <i />
                <small>3rd</small>
              </div>
            </div>
            <p className="key">
              <span>To the buyer</span>
              <span>To your stub</span>
            </p>
          </Link>
          <Link className="tile" href="/buy">
            <h3>Buy</h3>
            <p>Be paid first when the fund pays.</p>
            <ul className="lines box">
              <Row name="Test cash" value="80.00 TUSD" />
              <Row name="From Arc" value="0.08 USDC" />
              <Row name="MetaMask" value="Your USDC" />
            </ul>
          </Link>
          <Link className="tile" href="/ten-funds">
            <h3>Is 70% a fair price?</h3>
            <p>On 23 real funds, lenders about break even. At 60% they do better, but we worked that out afterwards.</p>
            <ul className="lines box">
              <Row name="Lenders, at 70%" value={percent(made(TESTED))} />
              <Row name="Lenders, at 60%" value={percent(made(sumOf(ALL, LOW)))} />
              <Row name="Without one unusual fund" value={`${percent(made(sumOf(CAREFUL, OURS)))}, ${percent(made(sumOf(CAREFUL, LOW)))}`} />
            </ul>
          </Link>
          {HAS_STUCK && (
            <Link className="tile full" href="/issuers">
              <h3>Run a fund? Open a pool for it.</h3>
              <p>You choose what it pays. Your holders get a page of their own, and sell there in one press.</p>
              <div className="bids">
                <span data-look="ink">Name it</span>
                <span>Choose what the pool pays</span>
                <span data-look="blue">Send the link</span>
                <span data-look="lime">Open in 30 seconds</span>
              </div>
            </Link>
          )}
        </div>
      </Seen>

      <Seen className="flow" id={HAS_POOL ? "bids" : "how"}>
        <h3 className="under">Can you wait an hour? Let buyers compete.</h3>
        <p className="sub">One real sale on testnet, from start to finish.</p>
        <ol className="four">
          <li>
            <p>First you lock your</p>
            <h4>Shares</h4>
            <div className="sheet">
              <span className="round">100</span>
              <b>Test fund shares</b>
              <small>In a contract of their own, for this sale only</small>
            </div>
          </li>
          <li>
            <p>Then buyers send you</p>
            <h4>Bids</h4>
            <ul className="lines">
              <Row name="Test buyer 1" value="75.00" />
              <Row name="Test buyer 2" value="80.00" look="best" />
              <Row name="Next bid from" value="80.80" look="faint" />
            </ul>
          </li>
          <li>
            <p>Accept one and get</p>
            <h4>Cash today</h4>
            <div className="sheet money">
              <small>In your wallet</small>
              <strong>
                <Count to={80} />
              </strong>
              <small className="ok">In the same transaction</small>
            </div>
          </li>
          <li>
            <p>When the fund pays, collect</p>
            <h4>Your stub</h4>
            <div className="torn">
              <div className="stubby">
                <small>100% paid. The buyer got 90.00</small>
                <strong>
                  <Count to={9.99} sign="+" />
                </strong>
              </div>
            </div>
          </li>
        </ol>
        <p className="proof">
          <Link href="/sale/84">See this sale in the contract</Link>
          <span>The buyers and the fund are ours. If the fund pays 80 or less, the stub pays nothing.</span>
        </p>
      </Seen>

      <Seen className="safe">
        <div className="night">
          <ul>
            {["List a fake fund", "Grab a later payment", "Take the shares back early", "Cash out too soon"].map((a) => (
              <li key={a}>
                {a} <small>Refused</small>
              </li>
            ))}
            <li>Attack stopped. No money moved.</li>
          </ul>
        </div>
        <div>
          <h3 className="under">Attack it. The contract says no.</h3>
          <p className="sub">Send real attacks at your own sale, and watch each one get refused on Stellar.</p>
          <dl>
            <div>
              <dt>176</dt>
              <dd>contract tests pass</dd>
            </div>
            <div>
              <dt>226 of 229</dt>
              <dd>
                bugs planted on purpose are caught. <a href={TESTS}>How</a>
              </dd>
            </div>
          </dl>
          <Link className="pill light" href="/break">
            Try to break it <Arrow />
          </Link>
        </div>
      </Seen>

      <Seen className="end">
        <div>
          <h2>
            See it in
            <br />
            about a minute.
          </h2>
          <p className="sub">A test wallet is made for you. Nothing to install, and no real money.</p>
        </div>
        <ul>
          <li>
            <Link href={SELL}>
              <b>I hold locked shares</b>
              <span>{HAS_POOL ? "Sell them in one press" : "Sell 100 test shares"}</span>
              <Arrow />
            </Link>
          </li>
          <li>
            <Link href="/buy">
              <b>I can wait</b>
              <span>Buy, and be paid first</span>
              <Arrow />
            </Link>
          </li>
          {HAS_POOL && (
            <li>
              <Link href="/lend">
                <b>I have cash that sits idle</b>
                <span>Lend it, and buy shares at a discount</span>
                <Arrow />
              </Link>
            </li>
          )}
          <li>
            <Link href="/issuers">
              <b>I run a fund</b>
              <span>{HAS_STUCK ? "Open a pool for it, on your own terms" : "Check if Stub can use it"}</span>
              <Arrow />
            </Link>
          </li>
        </ul>
      </Seen>
    </div>
  );
}
