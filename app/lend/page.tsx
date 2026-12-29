import type { Metadata } from "next";
import { HAS_POOL } from "../../lib/pool";
import { Lend } from "./lend";

export const metadata: Metadata = {
  title: "Lend: the pool that buys locked shares",
  description: "Testnet demo. Your cash waits in Blend, earns interest, and buys locked fund shares below what the fund pays.",
};

export default function Page() {
  if (!HAS_POOL) return <h1>This copy of the site has no pool.</h1>;
  return (
    <>
      <Lend />
      <section>
        <h2>Where the money comes from</h2>
        <ol className="how">
          <li>
            <b>While it waits</b>
            <span>The cash is lent out in Blend, and earns what borrowers there pay.</span>
          </li>
          <li>
            <b>When somebody sells</b>
            <span>The pool pays 96 for shares that the fund buys back at 100, and is repaid first.</span>
          </li>
          <li>
            <b>When the fund pays</b>
            <span>The pool keeps 98 of that 100, plus interest. The seller&apos;s stub gets the rest.</span>
          </li>
        </ol>
      </section>
      <section>
        <h2>What can go wrong</h2>
        <ul className="risks how">
          <li>
            <b>The fund does not pay</b>
            <span>Then the pool waits, and can lose what it paid. The seller keeps the cash.</span>
          </li>
          <li>
            <b>You may have to wait</b>
            <span>You can take out what is in Blend. The rest comes back when the fund pays.</span>
          </li>
          <li>
            <b>Blend has a problem</b>
            <span>The pool only lends there and never borrows, but a loss in Blend would be its loss too.</span>
          </li>
        </ul>
      </section>
    </>
  );
}
