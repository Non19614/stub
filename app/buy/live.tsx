"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import deployment from "../../deployment.json";
import { liveSales, type LiveSale } from "../../lib/live";
import { moneyOf } from "../../lib/money";

const SHOWN = 6;

/** Sales in the contract right now. Other visitors' too, so this list only looks. */
export function Live() {
  const [sales, setSales] = useState<LiveSale[] | "loading" | "failed">("loading");
  useEffect(() => {
    const look = () =>
      void liveSales(deployment.stub).then(setSales, () => setSales((old) => (old === "loading" ? "failed" : old)));
    look();
    const t = setInterval(look, 20_000);
    return () => clearInterval(t);
  }, []);
  const list = Array.isArray(sales) ? sales : [];

  return (
    <section data-live={Array.isArray(sales) ? list.length : sales}>
      <h2>Live in the contract</h2>
      <p className="intro">Read from the testnet now. These are test sales by visitors and by us.</p>
      {sales === "loading" && <p className="small">Reading the contract.</p>}
      {sales === "failed" && <p className="small">The testnet did not answer. Trying again.</p>}
      {Array.isArray(sales) && list.length === 0 && <p className="small">None right now. Your bid above will make one.</p>}
      {list.length > 0 && (
        <table className="count">
          <thead>
            <tr>
              <th scope="col">Sale</th>
              <th scope="col">State</th>
              <th scope="col">Best bid</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, SHOWN).map((s) => (
              <tr key={s.id}>
                <th scope="row">
                  <Link href={`/sale/${s.id}`}>Sale {s.id}</Link>
                </th>
                <td data-label="State">{s.stage === "open" ? "Open for bids" : "Sold, waiting for the fund"}</td>
                <td data-label="Best bid" className="num">
                  {s.bid ? `${moneyOf(s.cash).show(s.bid)} ${moneyOf(s.cash).code}` : "None yet"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
