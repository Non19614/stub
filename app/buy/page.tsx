import type { Metadata } from "next";
import { Buy } from "./buy";
import { Live } from "./live";

export const metadata: Metadata = {
  title: "Buy locked fund shares with Stub",
  description: "Testnet demo. Bid test cash for locked fund shares, and be paid first when the fund pays.",
};

export default function Page() {
  return (
    <>
      <Buy>
        <section>
          <h2>How you can lose</h2>
          <ol className="how risks">
            <li>
              <b>The fund never pays</b>
              <span>Nobody owes you the money: not the seller, and not Stub. You can lose it all.</span>
            </li>
            <li>
              <b>The issuer freezes the shares</b>
              <span>You cannot cash out until that ends. Your interest can keep running, but only a paying fund covers it.</span>
            </li>
            <li>
              <b>The issuer takes the shares back</b>
              <span>If it happens after the sale, you bear the loss and the seller keeps your cash.</span>
            </li>
          </ol>
        </section>
      </Buy>
      <Live />
    </>
  );
}
