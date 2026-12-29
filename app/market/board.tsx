"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import deployment from "../../deployment.json";
import { liveSales, type LiveSale } from "../../lib/live";
import { left } from "../../lib/market";
import { moneyOf } from "../../lib/money";
import { useHouse } from "../house";
import * as me from "../wallet";

const SHOWN = 12;

/** Every sale that takes bids now, read from the contract and not from a list of ours. */
export function Board() {
  const [sales, setSales] = useState<LiveSale[] | "loading" | "failed">("loading");
  const [my, setMy] = useState("");
  const look = useCallback(
    () =>
      void liveSales(deployment.stub).then(
        (all) => {
          setMy(me.address());
          setSales(all.filter((s) => s.stage === "open"));
        },
        () => setSales((old) => (old === "loading" ? "failed" : old)),
      ),
    [],
  );
  const house = useHouse(look);
  useEffect(() => {
    look();
    const t = setInterval(look, 15_000);
    return () => clearInterval(t);
  }, [look]);
  const list = Array.isArray(sales) ? sales : [];
  const now = Date.now() / 1000;

  return (
    <section data-market={Array.isArray(sales) ? list.length : sales}>
      <h2>Open for bids now</h2>
      <p className="intro">Read from the contract. The ones marked “our test sale” are always open, so you can bid without waiting for anybody. The others are by visitors.</p>
      {sales === "loading" && <p className="small">Reading the contract.</p>}
      {sales === "failed" && <p className="small">The testnet did not answer. Trying again.</p>}
      {Array.isArray(sales) && list.length === 0 && <p className="small">None right now. Open the first one above.</p>}
      {list.length > 0 && (
        <table className="count">
          <thead>
            <tr>
              <th scope="col">Sale</th>
              <th scope="col">Best bid</th>
              <th scope="col">Seller&apos;s share of the rest</th>
              <th scope="col">Closes in</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, SHOWN).map((s) => {
              const cur = moneyOf(s.cash);
              return (
                <tr key={s.id}>
                  <th scope="row">
                    <Link href={`/sale/${s.id}`}>{s.seller === my ? `Sale ${s.id}, yours` : `Bid on sale ${s.id}`}</Link>
                    {s.seller === house && <span className="small">Our test sale</span>}
                  </th>
                  <td data-label="Best bid" className="num">
                    {s.bid ? `${cur.show(s.bid)} ${cur.code}` : `from ${cur.show(s.lowest)} ${cur.code}`}
                  </td>
                  <td data-label="Seller's share of the rest" className="num">
                    {s.sellerBps / 100}%
                  </td>
                  <td data-label="Closes in">{left(s.closes - now)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
