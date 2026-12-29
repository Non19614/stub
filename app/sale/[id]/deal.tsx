"use client";

// A sale between two visitors: whoever opens the link can bid, and the seller takes
// the best bid or calls it off. The seller's page and the bidder's read the same
// contract, so neither has to trust the other, or us.

import { useState } from "react";
import type { SaleView } from "../../../lib/calls";
import { BIDS, BUYER_CASH, PAYOUTS, SELLER_BPS, SHARES, money } from "../../../lib/demo";
import { left, nextBid, nextCents, typed, whyNot } from "../../../lib/market";
import { isQuarterly } from "../../../lib/quarterly";
import { USDC, moneyOf } from "../../../lib/money";
import { splitOver } from "../../../lib/quote";
import type { Plan } from "../../steps";
import { useHouse } from "../../house";
import * as me from "../../wallet";
import { News } from "./news";
import type { Needs } from "./view";

const step = (key: string, todo: string, doing: string, done: string): Plan => ({ key, todo, doing, done });

export function Deal({
  id,
  sale,
  bid,
  bidder,
  mine,
  act,
  busy,
}: {
  id: number;
  sale: SaleView;
  /** The best bid, or 0. */
  bid: bigint;
  bidder: string;
  mine: boolean;
  act: (p: Plan, go: () => Promise<string>, needs?: Needs) => void;
  busy: boolean;
}) {
  const cur = moneyOf(sale.cash);
  const seconds = sale.bidsClose - Date.now() / 1000;
  const taking = seconds > 0;
  const winning = bid > 0n && bidder === me.address();
  const house = useHouse();
  const ours = sale.seller === house;
  const props = { id, sale, bid, act, busy };

  return (
    <section className="locked deal" data-bid={bid.toString()}>
      <article>
        <h2>{bid > 0n ? "Best bid" : "No bids yet"}</h2>
        <p className="figure">
          <span className="num">{cur.show(bid > 0n ? bid : sale.lowest)}</span>
          {bid > 0n ? `${cur.code} from ${winning ? "you" : "a buyer"}` : `${cur.code} is the lowest bid`}
        </p>
        <p>{taking ? `Bidding closes in ${left(seconds)}.` : "Bidding has closed. The seller has a day to accept."}</p>
        {mine && <Share />}
        {mine && <News id={id} best={bid > 0n ? `${cur.show(bid)} ${cur.code}` : ""} />}
      </article>
      <article>
        {mine ? <Seller {...props} /> : winning ? <Winning {...props} taking={taking} ours={ours} /> : taking ? <Bid {...props} /> : <Closed {...props} />}
      </article>
    </section>
  );
}

interface Part {
  id: number;
  sale: SaleView;
  bid: bigint;
  act: (p: Plan, go: () => Promise<string>, needs?: Needs) => void;
  busy: boolean;
}

function Share() {
  const [said, setSaid] = useState("");
  const copy = () =>
    void navigator.clipboard.writeText(location.href).then(
      () => setSaid("Link copied"),
      () => setSaid("Copy the address at the top of your browser"),
    );
  return (
    <div className="share">
      <button onClick={copy}>Copy the link for buyers</button>
      <p className="small" role="status">
        {said || "Anyone who opens it can bid. To try both sides yourself, open it in a private window."}
      </p>
    </div>
  );
}

function Seller({ id, sale, bid, act, busy }: Part) {
  const ours = BIDS[1];
  const cur = moneyOf(sale.cash);
  // Our test buyer steps in only when asked, and only if its bid would be taken.
  const canAsk = sale.cash !== USDC && Date.now() / 1000 < sale.bidsClose && ours >= nextBid(sale.lowest, bid);
  return (
    <>
      <h2>Your sale</h2>
      <p>
        {bid > 0n
          ? "Accept, and the cash reaches your wallet in the same transaction. You keep the stub."
          : "This page shows a bid as soon as the contract has it."}
      </p>
      {bid > 0n && (
        <button
          className="main"
          disabled={busy}
          onClick={() =>
            act(
              step("accept", "Accept", `Accepting ${cur.show(bid)} ${cur.code}`, `You accepted ${cur.show(bid)} ${cur.code}`),
              () => me.signSale("accept", id),
              false,
            )
          }
        >
          Accept {cur.show(bid)} {cur.code}
        </button>
      )}
      {canAsk && (
        <button
          disabled={busy}
          onClick={() =>
            act(
              step("bid2", "Our test buyer bids", "Our test buyer is bidding", `Our test buyer bid ${money(ours)} TUSD`),
              async () => (await me.ask("bid2", id)).hash!,
              false,
            )
          }
        >
          Ask our test buyer to bid {money(ours)}
        </button>
      )}
      <button
        disabled={busy}
        onClick={() =>
          act(
            step("cancel", "Call the sale off", "Calling the sale off", "You called the sale off. Your shares are free again"),
            () => me.callOff(id),
            false,
          )
        }
      >
        Call the sale off
      </button>
      {bid > 0n && <p className="small">If you call it off, the bidder gets all their money back.</p>}
    </>
  );
}

function Winning({ id, act, busy, taking, ours }: Part & { taking: boolean; ours: boolean }) {
  if (ours) {
    return (
      <>
        <h2>Your bid is the best</h2>
        <p>This is our test sale, so nobody has to be there. Ask, and our test seller accepts.</p>
        <button
          className="main"
          disabled={busy}
          onClick={() =>
            act(
              step("accept", "Our test seller accepts", "Our test seller is accepting", "Our test seller accepted your bid"),
              async () => (await me.ask("accept", id)).hash!,
              false,
            )
          }
        >
          Ask our test seller to accept
        </button>
        <p className="small">Then the fund pays you over three quarters of 90 seconds each.</p>
      </>
    );
  }
  return (
    <>
      <h2>Your bid is the best</h2>
      <p>The contract holds your money until the seller answers.</p>
      <p className="small">
        {taking ? "If somebody bids more, or" : "If"} the seller calls it off, you can collect all of it on this page.
      </p>
    </>
  );
}

function Closed({ id, sale, act, busy }: Part) {
  const free = Date.now() / 1000 > sale.bidsClose + 24 * 3_600;
  return (
    <>
      <h2>Bidding has closed</h2>
      <p>{free ? "The seller did not answer in time. Anyone can end this sale now." : "Only the seller can act for a day."}</p>
      {free && (
        <button
          disabled={busy}
          onClick={() =>
            act(step("cancel", "End the sale", "Ending the sale", "You ended the sale"), () => me.callOff(id))
          }
        >
          End this sale
        </button>
      )}
    </>
  );
}

function Bid({ id, sale, bid, act, busy }: Part) {
  const cur = moneyOf(sale.cash);
  const least = nextCents(sale.lowest, bid);
  const [text, setText] = useState("");
  if (sale.cash === USDC) {
    return (
      <>
        <h2>Bid</h2>
        <p>This sale takes USDC. Use the Buy page to bring some from another chain.</p>
      </>
    );
  }
  const amount = text === "" ? least : typed(text);
  const no = whyNot(amount, sale.lowest, bid, BUYER_CASH);
  const get = (percent: number): bigint =>
    splitOver((SHARES * BigInt(percent)) / 100n, amount ?? least, sale.sellerBps).buyer - (amount ?? least);
  return (
    <>
      <h2>Bid for these shares</h2>
      <label className="field bid">
        Your bid, in test TUSD
        <input
          inputMode="decimal"
          value={text}
          placeholder={money(least)}
          onChange={(e) => setText(e.target.value)}
          aria-invalid={no !== ""}
          aria-describedby="bid-says"
        />
      </label>
      <p className="small" id="bid-says" role="status">
        {no ||
          `If the fund pays 100% at once: ${gain(get(100))}. If it pays ${PAYOUTS[2]}%: ${gain(get(PAYOUTS[2]))}. If it never pays, you lose it all.`}
      </p>
      <button
        className="main"
        disabled={busy || no !== ""}
        onClick={() => {
          const n = amount!;
          act(
            step("bid", `Bid ${cur.show(n)} ${cur.code}`, `Bidding ${cur.show(n)} ${cur.code}`, `You bid ${cur.show(n)} ${cur.code}`),
            () => me.bid(id, n),
            { cash: n },
          );
          setText("");
        }}
      >
        Bid {no ? "" : `${cur.show(amount!)} ${cur.code}`}
      </button>
      <p className="small">
        {isQuarterly(sale.fund) && "This fund lets out 40 shares a quarter, so you wait three quarters. "}You are repaid first, then you get {100 - sale.sellerBps / 100}% of the rest
        {sale.sellerBps === SELLER_BPS ? "" : ". The seller chose that split"}. No wallet needed: this page makes a test one and fills it.
      </p>
    </>
  );
}
const gain = (n: bigint): string => (n < 0n ? `−${money(-n)}` : `+${money(n)}`);
