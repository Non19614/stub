"use client";

// The page of a fund that a visitor opened. Its maker says what a share is worth and what the
// fund pays. Anybody with the link gets test shares of it, and sells them in one press.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../../deployment.json";
import { readSale, type SaleView } from "../../../lib/calls";
import { STUCK_PAYOUTS, UNIT, money } from "../../../lib/demo";
import { OWN_CHOICES, nameOf, offerFor, readOwn, type OwnFund } from "../../../lib/own";
import { ONE_PRESS, readBought, readPool, type Bought, type PoolView } from "../../../lib/pool";
import { splitOver } from "../../../lib/quote";
import { isContract } from "../../../lib/fits";
import { approveOwn, collectStub, contractLink, getOwnShares, pay, quote, saleIn, saveSaleIn, say, sell, stubWaits } from "../../own-wallet";
import { Slider } from "../../slider";
import { Progress, Transactions, useSteps, type Plan } from "../../steps";
import { Ticket } from "../../ticket";
import * as me from "../../wallet";

interface Seen {
  fund: OwnFund;
  pool: PoolView;
  bought: Bought[];
  /** What one press gets now. */
  cash: bigint;
  /** This visitor's own sale here, if there is one. */
  sale: SaleView | null;
  /** What waits for this visitor in the contract. */
  waits: bigint;
}
const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });
const percent = (bps: bigint | number): string => `${Number(bps) / 100}%`;

async function look(pool: string): Promise<Seen | null> {
  const fund = isContract(pool) ? await readOwn(pool) : null;
  if (!fund) return null;
  const o = offerFor(fund);
  const [p, cash] = await Promise.all([readPool(o), quote(pool)]);
  const id = saleIn(pool);
  const [bought, sale] = await Promise.all([readBought(o, p.sales, 10), id ? readSale(deployment.stub, id) : null]);
  // A stub is only this visitor's while this browser has the wallet that sold.
  const mine = sale && sale.stub === me.address() ? sale : null;
  const waits = mine ? await stubWaits() : 0n;
  return { fund, pool: p, bought, cash, sale: mine, waits };
}

export function Fund({ pool }: { pool: string }) {
  const steps = useSteps();
  const { plan, run, press, busy, clear } = steps;
  const [seen, setSeen] = useState<Seen | null | "loading" | "failed">("loading");
  const [value, setValue] = useState(100);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const known = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const s = await look(pool);
      if (s && !known.current) setValue(Number(s.fund.valueBps / 100n));
      known.current = s !== null;
      setSeen(s);
    } catch {
      setSeen((old) => (old === "loading" ? "failed" : old));
    }
  }, [pool]);
  useEffect(() => {
    me.useOnly("instant");
    setLink(location.href);
    void refresh();
    const t = setInterval(() => void refresh(), 8_000);
    return () => {
      clearInterval(t);
      me.useOnly(null);
    };
  }, [refresh]);

  if (seen === "loading" || seen === "failed") {
    return (
      <div data-busy>
        <h1>Reading the fund</h1>
        <p className="lead">{seen === "failed" ? "The testnet did not answer. Trying again." : "Straight from its contract on Stellar."}</p>
      </div>
    );
  }
  if (!seen) {
    return (
      <div>
        <h1>There is no such fund.</h1>
        <p className="lead">Check the link, or open one of your own.</p>
        <p className="lead">
          <Link href="/issuers">Open a pool for your fund</Link>
        </p>
      </div>
    );
  }

  const { fund, cash, sale, waits, bought } = seen;
  const o = offerFor(fund);
  const name = nameOf(fund.code);
  const mine = fund.admin === me.address();
  const face = (ONE_PRESS * fund.valueBps) / 10_000n;
  const working = steps.now.length > 0 || steps.error !== "";
  const phase = !sale ? "start" : sale.stage === "sold" ? "sold" : "done";
  const got = sale ? sale.lowest : cash; // the pool names its price as the lowest bid
  const stub = sale && phase === "done" ? sale.toSeller : splitOver(face, got, fund.sellerBps).seller;
  const full = !sale && cash > seen.pool.most;

  const act = (p: Plan, go: () => Promise<string>) =>
    void press(async () => {
      plan([p]);
      await run(p, go);
      await refresh();
    });
  const sellNow = () =>
    void press(async () => {
      const S = {
        wallet: step("wallet", "Get a test wallet", "Making your test wallet", "Your test wallet is ready"),
        shares: step("shares", `Get 10 ${name} shares`, `Getting 10 ${name} shares`, `You got 10 ${name} shares`),
        approve: step("approve", "The test issuer approves your sale", "The test issuer is approving your sale", "The test issuer approved your sale's own holding contract"),
        sell: step("sell", `Sell for ${money(cash)} USDC`, `Selling for ${money(cash)} USDC`, `You sold 10 shares for ${money(cash)} USDC`),
      };
      plan([S.wallet, S.shares, S.approve, S.sell]);
      await run(S.wallet, () => me.getReady(false));
      await run(S.shares, () => getOwnShares(fund));
      await run(S.approve, () => approveOwn(fund));
      await run(S.sell, async () => (await sell(fund, cash)).hash);
      await refresh();
    });
  /** `p` percent of what the fund says a share is worth now. */
  const payOut = (id: number, p: number) =>
    void press(async () => {
      const S = [
        step("pay", `${name} pays ${p}%`, `${name} is paying ${p}%`, `${name} paid ${p}% of what it says, for sale ${id}`),
        step("collect", "The pool collects", "The pool is collecting", "The pool has its money back, and lent it out again"),
      ];
      plan(S);
      await run(S[0]!, () => pay(fund, id, Number((fund.valueBps * BigInt(p)) / 10_000n)));
      await run(S[1]!, () => me.collectForPool(pool, id));
      await refresh();
    });
  const copy = () =>
    void navigator.clipboard.writeText(link).then(
      () => setCopied(true),
      () => {},
    );

  return (
    <div data-phase={phase} data-busy={busy !== ""} data-sale={sale ? saleIn(pool) : 0} data-mine={mine} data-value={String(fund.valueBps)}>
      <h1>
        {mine ? (
          <>
            {name} holders
            <br />
            can leave early.
          </>
        ) : (
          <>
            Stuck in {name}?
            <br />
            Get cash today.
          </>
        )}
      </h1>
      <p className="lead">
        {mine
          ? "Your fund and its pool are live on testnet. Only your wallet can say what a share is worth, and pay."
          : `A pool pays ${percent(fund.payBps)} of what this fund says a share is worth. You keep a stub, for what it pays later.`}
      </p>

      {mine && (
        <div className="locked">
          <article>
            <h2>What you say a share is worth</h2>
            <p className="figure">
              <span className="num">{money((UNIT * fund.valueBps) / 10_000n)}</span> USDC, so the pool pays {money((cash * UNIT) / ONE_PRESS)}
            </p>
            <div className="set one">
              <Slider name="Say something else" value={value} range={OWN_CHOICES.value} show={money((UNIT * BigInt(value)) / 100n)} set={setValue} />
            </div>
            <button
              disabled={busy !== "" || BigInt(value) * 100n === fund.valueBps}
              onClick={() => act(step("say", "State the new value", "Stating the new value", `You said a share is worth ${money((UNIT * BigInt(value)) / 100n)}`), () => say(fund, value))}
            >
              Say it is worth {money((UNIT * BigInt(value)) / 100n)}
            </button>
          </article>
          <article className="result">
            <h2>Send this to your holders</h2>
            <label className="field">
              The page of {name}
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
            <button className="main" onClick={copy}>
              {copied ? "Copied" : "Copy the link"}
            </button>
            <p className="small">
              A holder presses once and is paid. Open it in a private window to be one, or sell below with this wallet. Test money only.
            </p>
          </article>
        </div>
      )}

      <section>
        {mine && <h2>Try it as a holder</h2>}
        <Ticket
          unit="USDC"
          torn={phase !== "start"}
          cashLabel={phase === "start" ? `Cash now, for 10 ${name} test shares` : "In your wallet"}
          cash={money(got)}
          cashMore={
            phase === "start" ? (
              <>
                {working && steps.now.some((s) => s.key === "sell") ? (
                  <Progress steps={steps} />
                ) : (
                  <button className="main" onClick={sellNow} disabled={busy !== "" || full || !fund.approved}>
                    {busy || `Sell now for ${money(cash)} USDC`}
                  </button>
                )}
                <p className="small" role="status">
                  {!fund.approved
                    ? "Stub has not listed this fund yet. Its maker can finish on the page for issuers."
                    : full
                      ? `Most of this pool waits for the fund. It can pay ${money(seen.pool.most)} for one sale now.`
                      : "Test money. A visitor runs this fund, and the lending market is Blend's."}
                </p>
              </>
            ) : (
              <p className="small">Paid by the pool. Yours whatever {name} does.</p>
            )
          }
          stub={phase === "done" ? (stub > 0n ? "paid" : "nothing") : "maybe"}
          stubLabel={phase === "done" ? (stub > 0n ? "Your stub" : "Your stub pays nothing this time") : `Your stub, if ${name} pays all it says`}
          stubValue={money(stub)}
          stubMore={
            <>
              {phase === "start" && <p className="small">{percent(fund.sellerBps)} of what it pays above what the pool is owed.</p>}
              {phase === "sold" && <p className="small">{mine ? "Now choose below what your fund pays." : `Waiting for ${name} to pay. This page looks every 8 seconds.`}</p>}
              {phase === "done" && waits > 0n && (
                <button
                  className="main"
                  disabled={busy !== ""}
                  onClick={() => act(step("stub", "Collect your stub", "Collecting your stub", "Your stub reached your wallet"), collectStub)}
                >
                  {busy || `Collect ${money(waits)} USDC`}
                </button>
              )}
              {phase === "done" && waits === 0n && stub > 0n && <p className="small">In your wallet.</p>}
            </>
          }
        />
        {phase === "done" && (
          <p className="choices">
            <button
              disabled={busy !== ""}
              onClick={() => {
                saveSaleIn(pool, 0);
                clear();
                void refresh();
              }}
            >
              Sell again
            </button>
          </p>
        )}
      </section>
      {working && !steps.now.some((s) => s.key === "sell") && <Progress steps={steps} />}
      <Transactions steps={steps} />

      <section>
        <h2>The pool, and what it bought</h2>
        {bought.length > 0 && (
          <table className="count">
            <thead>
              <tr>
                <th scope="col">Sale</th>
                <th scope="col">Shares that wait</th>
                <th scope="col">Came back</th>
                <th scope="col">{mine ? `${name} pays, of what it says` : "Now"}</th>
              </tr>
            </thead>
            <tbody>
              {bought.map((b) => (
                <tr key={b.id} data-bought={b.id}>
                  <th scope="row">
                    <Link href={`/sale/${b.id}`}>Sale {b.id}</Link>
                  </th>
                  <td data-label="Shares that wait" className="num">
                    {String(b.waits / UNIT)}
                  </td>
                  <td data-label="Came back" className="num">
                    {money(b.back)}
                  </td>
                  <td data-label={mine ? `${name} pays, of what it says` : "Now"}>
                    {b.waits === 0n
                      ? "Finished"
                      : mine
                        ? STUCK_PAYOUTS.map((p) => (
                            <button key={p} className="pay" disabled={busy !== ""} onClick={() => payOut(b.id, p)} aria-label={`Pay ${p}% for sale ${b.id}`}>
                              {p}%
                            </button>
                          ))
                        : `Waits for ${name}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <dl className="facts-list">
          <div>
            <dt>Its cash, lent out in Blend</dt>
            <dd className="num">{money(seen.pool.inBlend)} USDC</dd>
          </div>
          <div>
            <dt>The most one sale can get now</dt>
            <dd className="num">{money(seen.pool.most)} USDC</dd>
          </div>
          <div>
            <dt>The pool, which has no admin</dt>
            <dd>
              <a href={contractLink(o.pool)} target="_blank" rel="noreferrer">
                {o.pool.slice(0, 4)}…{o.pool.slice(-4)}
              </a>
            </dd>
          </div>
          <div>
            <dt>The fund, run by {mine ? "your wallet" : `${fund.admin.slice(0, 4)}…${fund.admin.slice(-4)}`}</dt>
            <dd>
              <a href={contractLink(o.fund)} target="_blank" rel="noreferrer">
                {o.fund.slice(0, 4)}…{o.fund.slice(-4)}
              </a>
            </dd>
          </div>
        </dl>
        <p className="small">Opened by a visitor on testnet. The same contracts as our own pool, checked by their code when this page opens.</p>
      </section>
      {!mine && (
        <section className="other">
          <h2>Do you run a fund?</h2>
          <p>Open a pool for it, with your own terms. It takes about a minute.</p>
          <p className="links">
            <Link href="/issuers">Open a pool for your fund</Link>
          </p>
        </section>
      )}
    </div>
  );
}
