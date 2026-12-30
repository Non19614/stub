"use client";

// Two holders of the same fund. One waits, one sells to the pool. The visitor says what the
// fund pays, and sees who ends with more. The same sums as the contract, before interest.

import Link from "next/link";
import { useState } from "react";
import { STUCK_PAYOUTS, money } from "../lib/demo";
import { STUCK, cashNow, ending } from "../lib/pool";

/** Real testnet sales to the pool that ended each way. */
const REAL: Record<number, number> = { 100: 218, 80: 212, 60: 213 };
const CASH = cashNow(STUCK);
const wide = (n: bigint): string => `${Number(n / 1_000_000n)}%`;

export function Two({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState(60);
  const e = ending(STUCK, p);
  const ahead = e.seller > e.waited;
  const gap = money(ahead ? e.seller - e.waited : e.waited - e.seller);
  return (
    <>
      <div className="said">
        <div className="pick" role="group" aria-label="What does the fund pay in the end?">
          {[...STUCK_PAYOUTS].reverse().map((x) => (
            <button key={x} aria-pressed={x === p} onClick={() => setP(x)}>
              The fund pays {x}%
            </button>
          ))}
        </div>
      </div>
      <ul className="two">
        <li data-ahead={!ahead}>
          <h3>One waits</h3>
          <dl>
            <div>
              <dt>Today</dt>
              <dd>0.00</dd>
            </div>
            <div>
              <dt>When the fund pays</dt>
              <dd>{money(e.waited)}</dd>
            </div>
          </dl>
          <div className="parts" aria-hidden="true">
            <span style={{ width: wide(e.waited) }} />
          </div>
          <p>
            Ends with <b>{money(e.waited)}</b>
          </p>
        </li>
        <li data-ahead={ahead}>
          <h3>One uses Stub</h3>
          <dl>
            <div>
              <dt>Today</dt>
              <dd>{money(CASH)}</dd>
            </div>
            <div>
              <dt>When the fund pays</dt>
              <dd>{money(e.stub)}</dd>
            </div>
          </dl>
          <div className="parts" aria-hidden="true">
            <span style={{ width: wide(CASH) }} />
            <span data-look="stub" style={{ width: wide(e.stub) }} />
          </div>
          <p>
            Ends with <b>{money(e.seller)}</b>
          </p>
        </li>
      </ul>
      <p className="verdict" role="status">
        {ahead ? "Stub" : "Waiting"} ends {gap} ahead. The lenders who bought the shares {e.lenders < 0n ? `lose ${money(-e.lenders)}` : `make ${money(e.lenders)}`}.
      </p>
      <p className="note">
        USDC, before interest. <Link href={`/sale/${REAL[p]}`}>A real testnet sale that ended this way</Link>
      </p>
      {children}
    </>
  );
}
