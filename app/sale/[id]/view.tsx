"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import deployment from "../../../deployment.json";
import {
  readBest,
  readOffer,
  readOwed,
  readSale,
  settleBySellerCall,
  type OwedView,
  type Part,
  type SaleView as Sale,
} from "../../../lib/calls";
import { M2 } from "../../../lib/m2";
import { BID_RULES, STUCK_PAYOUTS, UNIT } from "../../../lib/demo";
import { moneyOf } from "../../../lib/money";
import { BLEND_USDC, STUCK, offerOf } from "../../../lib/pool";
import { isQuarterly, quarterOf, readRoom, readRules, roomLeft, type Rules, type Used } from "../../../lib/quarterly";
import { u32, view } from "../../../lib/stellar";
import { Progress, Transactions, useSteps, type Plan } from "../../steps";
import * as me from "../../wallet";
import { Deal } from "./deal";
import { Pass } from "./pass";
import { Quarters } from "./quarters";

/** What a visitor needs before a step: any test wallet, or one with this much test cash. */
export type Needs = "wallet" | { cash: bigint } | false;

interface Seen {
  sale: Sale;
  owed: OwedView | null;
  buyer: string;
  /** The best bid. Once accepted, it is what the seller was paid that day. */
  bid: bigint;
  /** What the test fund pays now, in hundredths of a percent. */
  rate: number;
  /** Only for the fund that lets out a few shares each quarter. */
  quarterly: { rules: Rules; room: bigint } | null;
  /** Who each part is offered to. */
  offers: Record<Part, string>;
  /** Money this visitor can collect from the contract. */
  waiting: bigint;
}

const when = (t: number): string =>
  new Date(t * 1000).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const shares = (n: bigint): string => (n % UNIT ? (Number(n) / 1e7).toString() : String(n / UNIT));
const name = (a: string): string => (a === me.address() ? "You" : short(a));
const short = (a: string): string => `${a.slice(0, 4)}…${a.slice(-4)}`;
const step = (key: string, doing: string, done: string): Plan => ({ key, todo: doing, doing, done });

/** What one of our test funds pays for this sale, in hundredths of a percent. */
async function rateOf(fund: string, cash: string, id: number): Promise<number> {
  if (cash === BLEND_USDC) return Number((await view(fund, "pays", u32(id))) ?? 0);
  return Number(((await view(fund, "cfg", u32(id))) as { rate_bps: bigint } | null)?.rate_bps ?? 0);
}

async function look(id: number): Promise<Seen | null> {
  const sale = await readSale(deployment.stub, id);
  if (!sale) return null;
  const sold = M2 && sale.stage === "sold";
  const slow = isQuarterly(sale.fund);
  const [owed, best, rate, claim, stub, waiting, rules, room] = await Promise.all([
    sale.stage === "sold" ? readOwed(deployment.stub, id) : null,
    readBest(deployment.stub, id),
    // Only our own test fund says what it pays. The page works for any other fund too.
    slow ? null : rateOf(sale.fund, sale.cash, id).catch(() => 0),
    sold ? readOffer(deployment.stub, id, "claim") : "",
    sold ? readOffer(deployment.stub, id, "stub") : "",
    M2 && me.address() ? me.waiting(sale.cash) : 0n,
    slow && sold ? readRules(sale.fund) : null,
    slow && sold ? readRoom(sale.fund, sale.holder) : 0n,
  ]);
  return {
    sale,
    owed,
    buyer: sale.claim || (best?.buyer ?? ""),
    bid: best?.cash ?? 0n,
    rate: rate ?? 0,
    quarterly: rules && { rules, room },
    offers: { claim, stub },
    waiting,
  };
}

export function SaleView({ id }: { id: number }) {
  const valid = Number.isSafeInteger(id) && id > 0 && id < 2 ** 32;
  const [seen, setSeen] = useState<Seen | null | "loading" | "failed">("loading");
  const [mine, setMine] = useState(false);
  const steps = useSteps();
  const used = useRef<Used | null>(null);

  const refresh = useCallback(async () => {
    if (!valid) return setSeen(null);
    try {
      const now = await look(id);
      if (now?.quarterly) now.quarterly.room = roomLeft(now.quarterly, used.current, Date.now() / 1000);
      setMine(now?.sale.seller === me.address());
      setSeen(now);
    } catch {
      setSeen((old) => (old === "loading" ? "failed" : old));
    }
  }, [id, valid]);
  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 8_000);
    return () => clearInterval(t);
  }, [refresh]);

  const owed = seen && typeof seen === "object" ? seen.owed : null;
  const losing = owed !== null && owed.payable && (!owed.fundOpen || owed.frozen);
  // The quarterly fund opens and shuts every minute and a half, which is not worth a warning.
  const slow = seen !== null && typeof seen === "object" && seen.quarterly !== null;
  const running = !slow && owed !== null && !owed.payable && owed.fundOpen && !owed.frozen;

  // If nobody presses the button within 30 seconds, ask our server to check.
  useEffect(() => {
    if (!losing) return;
    const t = setTimeout(() => void fetch("/api/upkeep").then(refresh, () => {}), 30_000);
    return () => clearTimeout(t);
  }, [losing, refresh]);

  if (seen === "loading") return <Message title={`Sale ${id}`} text="Reading the contract." busy />;
  if (seen === "failed") {
    return <Message title={`Sale ${id}`} text="The testnet did not answer. Trying again." busy />;
  }
  if (!seen) return <Message title="There is no such sale." text="Check the number in the link." />;

  const { sale, buyer, bid, rate, offers, waiting, quarterly } = seen;
  const my = me.address();
  const forPool = STUCK.pool !== "" && sale.claim === STUCK.pool;
  /** Bought by the pool of a fund that a visitor opened: only they decide what it pays. */
  const own = sale.cash === BLEND_USDC && !/^G/.test(sale.claim || "G") && offerOf(sale.claim) === null;
  const cur = moneyOf(sale.cash);
  // Shares that are really there: the issuer may have taken some.
  const there = owed?.shares ?? sale.left;
  const gone = sale.left - there;
  const act = (p: Plan, go: () => Promise<string>, needs: Needs = "wallet") =>
    void steps.press(async () => {
      if (needs) {
        steps.setBusy("Getting your test wallet ready");
        await (needs === "wallet" ? me.getShares() : me.getCashToBid(needs.cash));
      }
      steps.plan([p]);
      await steps.run(p, go);
      await refresh();
    });
  const button = (text: string, press: () => void, main = false) => (
    <button className={main ? "main" : ""} onClick={press} disabled={steps.busy !== ""}>
      {main && steps.busy ? "Please wait" : text}
    </button>
  );
  const pays = (there * BigInt(rate)) / 10_000n;
  const due = Date.now() / 1000 >= sale.sellerCutoff;
  const stage = {
    open: "Open for bids",
    sold: "Sold, waiting for the fund",
    done: "Finished",
  }[sale.stage];

  return (
    <div data-losing={losing} data-running={running} data-busy={steps.busy !== ""}>
      <h1>Sale {id}</h1>
      <p className="lead">{stage}. Read live from the contract.</p>
      {M2 && sale.stage === "open" && (
        <Deal id={id} sale={sale} bid={bid} bidder={buyer} mine={mine} act={act} busy={steps.busy !== ""} />
      )}
      <Progress steps={steps} />
      {sale.stage === "open" && M2 && !mine && (
        <section>
          <h2>Before you bid</h2>
          <p>{BID_RULES.lost}</p>
          <p>
            {BID_RULES.raise} {BID_RULES.day}
          </p>
        </section>
      )}
      {owed?.frozen && (
        <div className="notice error" role="alert">
          <p>
            <b>The issuer has frozen this sale&apos;s shares.</b> Nobody can cash them out until
            that ends. The buyer&apos;s interest can keep running, and other sales are not affected.
          </p>
        </div>
      )}
      {gone > 0n && (
        <div className="notice error" role="alert">
          <p>
            <b>The issuer has taken back {shares(gone)} shares.</b> The buyer bears this loss. What is
            left pays the buyer first.
          </p>
        </div>
      )}

      {losing && (
        <div className="notice error" role="alert">
          <p>
            <b>The buyer cannot cash out, and their interest is still stopped.</b> Anyone can
            restart it. Our server checks too, but do not rely on it.
          </p>
          {button(
            "Restart interest",
            () =>
              act(step("closed", "Restarting interest", "You restarted the buyer's interest"), () =>
                me.signSale("mark_closed", id),
              ),
            true,
          )}
        </div>
      )}
      {running && (
        <div className="notice">
          <p>
            <b>The fund is open, and the buyer&apos;s interest is still running.</b> Anyone can stop
            it, so the seller does not pay for a delay.
          </p>
          {button(
            "Stop interest",
            () =>
              act(step("payable", "Stopping interest", "You stopped the buyer's interest"), () =>
                me.signSale("mark_payable", id),
              ),
            true,
          )}
        </div>
      )}

      {quarterly && owed && !owed.frozen && (
        <Quarters
          sale={sale}
          owed={owed}
          bid={bid}
          rules={quarterly.rules}
          room={quarterly.room}
          mine={mine}
          busy={steps.busy !== ""}
          cashOut={(n, pays, by) =>
            act(
              step("settle", "Cashing out this quarter's shares", `Cashed out ${shares(n)} shares`),
              async () => {
                try {
                  const hash =
                    by === "pool"
                      ? await me.collectForPool(sale.claim, id)
                      : by === "ours"
                        ? (await me.ask("cashout", id, 100)).hash!
                        : await me.cashOutClaim(id, n, pays);
                  // The testnet is several computers, and the next one to answer may be a few
                  // seconds behind. So remember it here: these shares are gone this quarter.
                  used.current = { quarter: quarterOf(quarterly.rules, Date.now() / 1000), room: quarterly.room - n };
                  return hash;
                } catch (e) {
                  if ((await readRoom(sale.fund, sale.holder)) >= n) throw e;
                  throw new Error("The window shut before this arrived. Nothing moved. Try again next quarter.");
                }
              },
              by === "pool" && "wallet", // whoever owns the claim has one, and the window is short
            )
          }
        />
      )}
      <dl className="facts-list">
        {sale.acceptedAt > 0 && (
          <Fact name={`The seller got, on ${when(sale.acceptedAt)}`} value={`${cur.show(bid)} ${cur.code}`} strong />
        )}
        {sale.toSeller > 0n && (
          <Fact name="And later, from the stub" value={`+${cur.show(sale.toSeller)} ${cur.code}`} strong />
        )}
        {owed && (
          <>
            <Fact name="The buyer is owed" value={`${cur.show(owed.total)} ${cur.code}`} strong />
            <Fact name="Of that, interest" value={`${cur.show(owed.interest)} ${cur.code}`} />
            <Fact
              name="Interest"
              value={`${sale.rateBps / 100}% a year, ${owed.payable ? "stopped" : "running"}`}
            />
            {!quarterly && <Fact name="Test fund" value={owed.fundOpen ? `open, pays ${rate / 100}%` : "shut"} />}
          </>
        )}
        <Fact name="Shares still locked" value={`${shares(sale.stage === "done" ? 0n : there)} of ${shares(sale.count)}`} />
        <Fact name="Fund has paid in" value={`${cur.show(sale.paidIn)} ${cur.code}`} />
        {sale.toSeller === 0n && <Fact name="Seller's stub so far" value={`${cur.show(0n)} ${cur.code}`} />}
        <Fact name="Seller may cash out from" value={when(sale.sellerCutoff)} />
        <Fact name="Seller" value={mine ? "You" : short(sale.seller)} />
        <Fact name={sale.stage === "open" ? "Best bidder" : "Buyer"} value={buyer ? name(buyer) : "none yet"} />
        <Fact name="Seller's stub" value={`${sale.sellerBps / 100}% of anything above what the buyer is owed`} />
        {M2 && <Fact name="Owner of the stub" value={name(sale.stub)} />}
      </dl>

      {M2 && sale.stage === "sold" && owed && (
        <Pass id={id} sale={sale} owed={owed} offers={offers} act={act} busy={steps.busy !== ""} />
      )}
      {M2 && waiting > 0n && (
        <section>
          <h2>Your money is waiting</h2>
          {button(`Collect ${cur.show(waiting)} ${cur.code}`, () =>
            act(step("collect", "Collecting", "The money reached your wallet"), () => me.withdraw(sale.cash), false),
          )}
        </section>
      )}
      {M2 && !quarterly && owed?.fundOpen && !owed.frozen && my !== "" && sale.claim === my && there > 0n && (
        <section>
          <h2>Your claim</h2>
          <p>The fund is open. Cash out when you like.</p>
          {button(`Cash out for ${cur.show(pays)} ${cur.code}`, () =>
            act(
              step("settle", "Cashing out", "You cashed the shares out"),
              () => me.cashOutClaim(id, there, pays),
              false,
            ),
          )}
        </section>
      )}

      {forPool && owed && !owed.frozen && (
        <section>
          <h2>The lenders&apos; pool bought this one</h2>
          {owed.fundOpen && there > 0n ? (
            <>
              <p>The fund pays {rate / 100}%. Anyone can collect it, and the cash goes to the pool.</p>
              {button(`Collect ${cur.show(pays)} ${cur.code} for the pool`, () =>
                act(step("collect", "Collecting from the fund", "The fund paid"), () => me.collectForPool(sale.claim, id)),
              )}
            </>
          ) : mine ? (
            <>
              <p>What does our test fund pay for your shares in the end?</p>
              <div className="choices">
                {STUCK_PAYOUTS.map((p) => (
                  <span key={p}>
                    {button(`${p}%`, () =>
                      act(step("open", `The fund is paying ${p}%`, `The fund pays ${p}%`), async () => (await me.ask("open", id, p)).hash!, false),
                    )}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p>It waits for the fund to pay.</p>
          )}
        </section>
      )}
      {own && (
        <section>
          <h2>A visitor runs this fund</h2>
          <p>
            Its pool bought these shares. <Link href={`/fund/${sale.claim}`}>See the fund and its pool</Link>
          </p>
        </section>
      )}
      {mine && owed && !quarterly && !forPool && !own && (
        <section>
          <h2>Test fund</h2>
          <p>Ours, for this sale only. Open and shut it to see what the contract does.</p>
          <div className="choices">
            {owed.fundOpen
              ? button("Shut the test fund", () =>
                  act(step("shut", "Shutting the test fund", "Test fund shut"), async () => {
                    return (await me.ask("shut", id, 100)).hash!;
                  }, false),
                )
              : button("Open the test fund", () =>
                  act(step("open", "Opening the test fund", "Test fund opened at 100%"), async () => {
                    return (await me.ask("open", id, 100)).hash!;
                  }, false),
                )}
            {M2 &&
              owed.fundOpen &&
              !owed.frozen &&
              there > 0n &&
              button("Let the test buyer cash out", () =>
                act(step("cashout", "The test buyer is cashing out", "The test buyer cashed out"), async () => {
                  return (await me.ask("cashout", id, rate / 100)).hash!;
                }, false),
              )}
            {due &&
              owed.fundOpen &&
              !owed.frozen &&
              sale.stub === my &&
              pays >= owed.total &&
              button(`Cash out for ${cur.show(pays)} ${cur.code}`, () =>
                act(step("settle", "Cashing out", "You cashed the shares out"), async () => {
                  // Refuse anything below what this page shows.
                  const call = settleBySellerCall(deployment.stub, id, there, pays);
                  return (await me.act(call)).hash;
                }),
              )}
          </div>
        </section>
      )}
      <Transactions steps={steps} />
    </div>
  );
}

function Fact({ name, value, strong }: { name: string; value: string; strong?: boolean }) {
  return (
    <div data-strong={strong ?? false}>
      <dt>{name}</dt>
      <dd className={/^\+?[\d.]+( TUSD| USDC)?$/.test(value) ? "num" : ""}>{value}</dd>
    </div>
  );
}

function Message({ title, text, busy }: { title: string; text: string; busy?: boolean }) {
  return (
    <div data-busy={busy ?? false}>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      {!busy && <Link href="/sell">Start a sale</Link>}
    </div>
  );
}
