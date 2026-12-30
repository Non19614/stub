import type { Metadata } from "next";
import Link from "next/link";
import { HAS_POOL } from "../../lib/pool";
import { Now } from "./now";

export const metadata: Metadata = {
  title: "Sell locked fund shares now, in one transaction",
  description: "Testnet demo. A pool of lenders buys your locked shares at once. Its cash waits in Blend until you need it.",
};

export default function Page() {
  if (!HAS_POOL) return <h1>This copy of the site has no pool.</h1>;
  return (
    <Now>
      <section>
        <h2>How it works</h2>
        <ol className="how">
          <li>
            <b>Lenders put cash in</b>
            <span>
              It waits in Blend, a lending market on Stellar, and earns interest there. <Link href="/lend">See the pool</Link>
            </span>
          </li>
          <li>
            <b>You press once</b>
            <span>The pool pays a fixed part of what the fund says a share is worth. That part is written into the contract, and nobody can change it.</span>
          </li>
          <li>
            <b>The fund pays</b>
            <span>The pool gets its money back first, with interest. You split the rest in half.</span>
          </li>
        </ol>
      </section>
    </Now>
  );
}
