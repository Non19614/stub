import type { Metadata } from "next";
import { HAS_POOL } from "../../lib/pool";
import { Lend } from "./lend";

export const metadata: Metadata = {
  title: "Lend: the pool that buys locked shares",
  description: "Testnet demo. Your cash waits in Blend, earns interest, and buys locked fund shares for less than the fund says they are worth.",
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
            <span>The pool pays 60 or 70 for shares that the fund says are worth 100, and is repaid first.</span>
          </li>
          <li>
            <b>When the fund pays</b>
            <span>If it pays all 100, the 70% pool keeps 85 and the 60% pool keeps 80, plus interest. The seller&apos;s stub gets the rest.</span>
          </li>
        </ol>
      </section>
      <section>
        <h2>What can go wrong</h2>
        <ul className="risks how">
          <li>
            <b>The fund pays less, or nothing</b>
            <span>Below what the pool paid, 60 or 70, it loses money. If it never pays, all that was paid for its shares is gone. The seller keeps the cash.</span>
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
