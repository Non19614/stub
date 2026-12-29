import type { Metadata } from "next";
import { BID_RULES } from "../../lib/demo";
import { M2 } from "../../lib/m2";
import { Sell } from "./sell";


export const metadata: Metadata = {
  title: "Sell locked fund shares with Stub",
  description: "Testnet demo. Get cash now for locked fund shares, and keep a stub.",
};

export default function Page() {
  return (
    <Sell>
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
