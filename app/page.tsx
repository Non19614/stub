import type { Metadata } from "next";
import Link from "next/link";
import "./home.css";
import { STUCK_PAYOUTS, money } from "../lib/demo";
import { HAS_POOL, OFFERS, STUCK, HAS_STUCK, cashNow, ending } from "../lib/pool";
import { Count, Seen } from "./seen";

export const metadata: Metadata = {
  title: "Stub: stuck in a fund? Get cash today",
  description: "Sell locked fund shares for cash now, and keep a share of what the fund pays later. Live on Stellar testnet.",
};

/** What the first offer pays for 10 shares. */
const CASH = OFFERS[0] ? money(cashNow(OFFERS[0])) : "";
/** A copy of the site without the lenders' pool still sells to bidders. */
const SELL = HAS_POOL ? "/now" : "/sell";
const SOURCE = "https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/";
const TESTS = "https://github.com/Non19614/stub#how-it-was-tested";

/** One real testnet sale to the pool, 218: the fund paid all it said. */
const HANGING = [
  { x: -305, y: 236, look: "ink", big: "7.00", small: "cash today" },
  { x: 0, y: 150, look: "blue", big: "+1.49", small: "your stub" },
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

      {HAS_STUCK && (
        <Seen className="ends">
          <h2>And if the fund pays less?</h2>
          <p className="sub">
            You sell shares it says are worth 10.00, and get {CASH} at once. Your cash is safe. The stub shrinks first, then the lenders lose.
          </p>
          <ul>
            {STUCK_PAYOUTS.map((p) => {
              const e = ending(STUCK, p);
              return (
                <li key={p}>
                  <h3>The fund pays {p}%</h3>
                  <p>
                    <b>{money(e.seller)}</b>&ensp;for you
                  </p>
                  <div className="parts" aria-hidden="true">
                    <span style={{ width: `${Number(cashNow(STUCK) / 1_000_000n)}%` }} />
                    <span data-look="stub" style={{ width: `${Number(e.stub / 1_000_000n)}%` }} />
                  </div>
                  <p>{e.stub > 0n ? `${CASH} at once, ${money(e.stub)} from the stub` : `${CASH} at once, and no stub`}</p>
                  <p data-loss={e.lenders < 0n}>Lenders {e.lenders < 0n ? `lose ${money(-e.lenders)}` : `make ${money(e.lenders)}`}</p>
                </li>
              );
            })}
          </ul>
          <p className="note">USDC, before interest. You choose what our test fund pays, on the next page.</p>
        </Seen>
      )}

      <Seen className="flow" id={HAS_POOL ? undefined : "how"}>
        <h2>
          Can you wait an hour?
          <br />
          Let buyers compete.
        </h2>
        <p className="sub">One real sale on testnet, from start to finish.</p>
        <ol className="four">
          <li>
            <p>First you lock your</p>
            <h3>Shares</h3>
            <div className="sheet">
              <span className="round">100</span>
              <b>Test fund shares</b>
              <small>In a contract of their own, for this sale only</small>
            </div>
          </li>
          <li>
            <p>Then buyers send you</p>
            <h3>Bids</h3>
            <ul className="lines">
              <Row name="Test buyer 1" value="75.00" />
              <Row name="Test buyer 2" value="80.00" look="best" />
              <Row name="Next bid from" value="80.80" look="faint" />
            </ul>
          </li>
          <li>
            <p>Accept one and get</p>
            <h3>Cash today</h3>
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
            <h3>Your stub</h3>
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

      <Seen className="suite">
        <div className="split">
          <h2>
            Try every side
            <br />
            of the deal.
          </h2>
          <p className="sub">Sell to a stranger, buy as one, or open a pool for a fund of your own. All of it runs on Stellar.</p>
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
          <Link className="tile" href="/real-case">
            <h3>A real fund, replayed</h3>
            <p>KBS Legacy, from its own filings. A share.</p>
            <ul className="lines box">
              <Row name="Sold outright" value="$6.19" />
              <Row name="With Stub, if bid $5.00" value="$6.65" look="best" />
              <Row name="Waited to the end" value="$8.47" />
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
          <h2>
            Attack it.
            <br />
            The contract says no.
          </h2>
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
