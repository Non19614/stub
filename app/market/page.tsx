import type { Metadata } from "next";
import { BID_RULES } from "../../lib/demo";
import { Board } from "./board";
import { Offer } from "./offer";

export const metadata: Metadata = {
  title: "Stub market: sell to another person, on your own terms",
  description: "Testnet demo. Set your lowest price and your share, send the link, and take the best bid.",
};

export default function Page() {
  return (
    <>
      <h1>
        Sell to a real person.
        <br />
        On your own terms.
      </h1>
      <p className="lead">You set the price and your share. Anyone with the link can bid.</p>
      <Offer />
      <Board />
      <section>
        <h2>The rules, kept by the contract</h2>
        <ol className="how">
          <li>
            <b>Bids are paid up front</b>
            <span>
              Every bid is cash the contract already holds. {BID_RULES.raise} If you are outbid, collect your money at
              any time.
            </span>
          </li>
          <li>
            <b>Only you can accept</b>
            <span>The cash reaches you in the same transaction. {BID_RULES.day}</span>
          </li>
          <li>
            <b>The buyer is paid first</b>
            <span>{BID_RULES.lost}</span>
          </li>
        </ol>
      </section>
    </>
  );
}
