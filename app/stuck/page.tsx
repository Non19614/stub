import type { Metadata } from "next";
import Link from "next/link";
import {
  COMMAND, COUNTED, EMPTY, LOCKED, OPEN, RESULT, SCHEDULE,
  addresses, buyers, day, explorer, priceDay, value, whole, type Row,
} from "../../lib/stuck-view";

export const metadata: Metadata = {
  title: "Who is stuck on Stellar",
  description: "Our own count of who holds fund and bond tokens on Stellar, and how they can get out.",
};

const Out = ({ href, children }: { href: string; children: string }) => (
  <a href={href} rel="noreferrer">
    {children}
  </a>
);

function Locked({ t }: { t: Row }) {
  return (
    <article>
      <h2>
        {t.name} <span className="code">{t.code}</span>
      </h2>
      <p className="figure">
        <span className="num">{whole(addresses(t))}</span> addresses hold it
      </p>
      <dl>
        <div>
          <dt>Money waiting to buy it on Stellar</dt>
          <dd className="num">{buyers(t)}</dd>
        </div>
        <div>
          <dt>Term ends</dt>
          <dd>{day(t.redemption.date!)}</dd>
        </div>
      </dl>
      <p className="small">
        {t.redemption.text}.{" "}
        {t.market.anyPriceCounts && t.market.bids > 0 &&
          "The issuer publishes no price, so we count every bid, even very low ones."}
      </p>
      <p className="small links">
        <Out href={t.redemption.source}>Terms</Out> <Out href={explorer(t)}>Token on Stellar</Out>{" "}
        <Out href={t.confirmedBy}>Issuer confirms the token</Out>
      </p>
    </article>
  );
}

function Table({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <details className="fold">
      <summary>{rows.length} tokens</summary>
      <table className="count">
        <caption className="hidden">{label}</caption>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Addresses</th>
            <th scope="col">Value</th>
            <th scope="col">Money waiting to buy</th>
            <th scope="col">Sources</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.contract}>
              <th scope="row">
                <b>{t.code}</b>
                <span className="small">
                  {t.name}, {t.issuedBy}. {t.redemption.text}.
                </span>
              </th>
              <td data-label="Addresses" className="num">
                {t.holders ? whole(addresses(t)) : "Not measured"}
              </td>
              <td data-label="Value">
                <span className="num">{value(t)}</span>
                {t.price && <span className="small">{priceDay(t)}</span>}
              </td>
              <td data-label="Money waiting to buy" className="num">
                {buyers(t)}
              </td>
              <td data-label="Sources" className="links">
                <Out href={explorer(t)}>Token</Out>
                {t.price && <Out href={t.price.source}>Price</Out>}
                <Out href={t.redemption.source}>Terms</Out>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export default function Page() {
  return (
    <>
      <h1>
        Locked until 2029,
        <br />
        with almost no buyers.
      </h1>
      <p className="lead">
        We counted who holds {COUNTED} fund and bond tokens on Stellar. Holders of {LOCKED.length} of them have years
        to wait.
      </p>
      <div className="locked">
        {LOCKED.map((t) => (
          <Locked key={t.contract} t={t} />
        ))}
      </div>
      <p className="small after">
        Counted on {day(RESULT.ledger.closedAt)}. An address is not a person: one person can have several, and one can
        hold for many people.
      </p>

      <section className="problem">
        <h2>Stub is for this wait: cash now, and a share of what is paid later.</h2>
        <p>
          <Link href="/sell" className="go">
            Try a test sale
          </Link>
        </p>
        <p className="small">Stub is a testnet demo. None of these issuers works with us, and their tokens are not in it.</p>
      </section>

      <section>
        <h2>No cash-in date published</h2>
        <p className="intro">Some pay out on request. None publishes a date we could find.</p>
        <Table rows={OPEN} label="Tokens with no published cash-in date" />
      </section>

      <section>
        <h2>No market, but not stuck</h2>
        <p className="intro">These funds take cash-in orders every business day, so their holders do not need Stub.</p>
        <Table rows={SCHEDULE} label="Funds that take orders every business day" />
      </section>

      <section>
        <h2>How we counted</h2>
        <p>
          We read Stellar&apos;s whole public ledger number <span className="num">{RESULT.ledger.number}</span>, and
          checked every file against its hash. We counted {RESULT.check.length} tokens a second way, on Stellar&apos;s
          free server.
        </p>
        <ul className="rows checks">
          {RESULT.check.map((c) => (
            <li key={c.code}>
              <span>{c.code}</span>
              <span className="num">
                {whole(c.archive)} from the ledger, {whole(c.horizon)} from the server
              </span>
            </li>
          ))}
        </ul>
        <p>
          We counted this ledger again on GitHub with this command. All {RESULT.count.length} tokens matched. You can run it
          too, from <a href="https://github.com/Non19614/stub">the code on GitHub</a>. It downloads about 5 GB.
        </p>
        <pre className="num">{COMMAND}</pre>
        <p className="links">
          <a href="/measure/stuck.json">All results, with every bid and pool</a>
        </p>
        <details className="fold">
          <summary>What we could not count</summary>
          <ul>
            {RESULT.notConfirmed.map((n) => (
              <li key={n.name}>
                <span>{n.name}</span>
                <span className="small">Address not confirmed: {n.why}</span>
              </li>
            ))}
            <li>
              <span>{EMPTY.map((t) => t.code).join(", ")}</span>
              <span className="small">Nobody holds them</span>
            </li>
          </ul>
        </details>
        <p className="small after">
          This is not every token on Stellar. Do not add the values together: some tokens wrap others, so money would be
          counted twice. Bids below 90% of a published price are left out.
        </p>
      </section>
    </>
  );
}
