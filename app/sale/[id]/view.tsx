"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import deployment from "../../../deployment.json";
import {
  readBest,
  readOwed,
  readSale,
  settleBySellerCall,
  type OwedView,
  type SaleView as Sale,
} from "../../../lib/calls";
import { UNIT, money } from "../../../lib/demo";
import { sendCall, u32, view } from "../../../lib/stellar";
import { Progress, Transactions, useSteps, type Plan } from "../../steps";
import * as me from "../../wallet";

interface Seen {
  sale: Sale;
  owed: OwedView | null;
  buyer: string;
  /** What the test fund pays now, in hundredths of a percent. */
  rate: number;
}

const when = (t: number): string =>
  new Date(t * 1000).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const short = (a: string): string => `${a.slice(0, 4)}…${a.slice(-4)}`;
const step = (key: string, doing: string, done: string): Plan => ({ key, todo: doing, doing, done });

async function look(id: number): Promise<Seen | null> {
  const sale = await readSale(deployment.stub, id);
  if (!sale) return null;
  const [owed, best, cfg] = await Promise.all([
    sale.stage === "sold" ? readOwed(deployment.stub, id) : null,
    readBest(deployment.stub, id),
    view(sale.fund, "cfg", u32(id)) as Promise<{ rate_bps: bigint } | null>,
  ]);
  return { sale, owed, buyer: best?.buyer ?? "", rate: Number(cfg?.rate_bps ?? 0) };
}

export function SaleView({ id }: { id: number }) {
  const valid = Number.isSafeInteger(id) && id > 0 && id < 2 ** 32;
  const [seen, setSeen] = useState<Seen | null | "loading" | "failed">("loading");
  const [mine, setMine] = useState(false);
  const steps = useSteps();

  const refresh = useCallback(async () => {
    if (!valid) return setSeen(null);
    try {
      const now = await look(id);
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
  const losing = owed !== null && owed.payable && !owed.fundOpen;
  const running = owed !== null && !owed.payable && owed.fundOpen;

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

  const { sale, buyer, rate } = seen;
  const act = (p: Plan, go: () => Promise<string>, needsWallet = true) =>
    void steps.press(async () => {
      if (needsWallet) {
        steps.setBusy("Getting your test wallet ready");
        await me.getShares();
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
  const pays = (sale.left * BigInt(rate)) / 10_000n;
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

      {losing && (
        <div className="notice error" role="alert">
          <p>
            <b>The fund has shut, and the buyer&apos;s interest is still stopped.</b> Anyone can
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
      <Progress steps={steps} />

      <dl className="facts-list">
        {owed && (
          <>
            <Fact name="The buyer is owed" value={`${money(owed.total)} TUSD`} strong />
            <Fact name="Of that, interest" value={`${money(owed.interest)} TUSD`} />
            <Fact
              name="Interest"
              value={`${sale.rateBps / 100}% a year, ${owed.payable ? "stopped" : "running"}`}
            />
            <Fact
              name="Test fund"
              value={owed.fundOpen ? `open, pays ${rate / 100}%` : "shut"}
            />
          </>
        )}
        <Fact name="Shares still locked" value={`${sale.left / UNIT} of ${sale.count / UNIT}`} />
        <Fact name="Fund has paid in" value={`${money(sale.paidIn)} TUSD`} />
        <Fact name="Seller's stub so far" value={`${money(sale.toSeller)} TUSD`} />
        <Fact name="Seller may cash out from" value={when(sale.sellerCutoff)} />
        <Fact name="Seller" value={mine ? "You" : short(sale.seller)} />
        <Fact name="Test buyer" value={buyer ? short(buyer) : "none yet"} />
      </dl>

      {mine && owed && (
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
            {due &&
              owed.fundOpen &&
              pays >= owed.total &&
              button(`Cash out for ${money(pays)} TUSD`, () =>
                act(step("settle", "Cashing out", "You cashed the shares out"), async () => {
                  // Refuse anything below what this page shows.
                  const call = settleBySellerCall(deployment.stub, id, sale.left, pays);
                  return (await sendCall(me.wallet(), call)).hash;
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
      <dd className={/^[\d.]+( TUSD)?$/.test(value) ? "num" : ""}>{value}</dd>
    </div>
  );
}

function Message({ title, text, busy }: { title: string; text: string; busy?: boolean }) {
  return (
    <div data-busy={busy ?? false}>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      {!busy && <Link href="/">Start a sale</Link>}
    </div>
  );
}
