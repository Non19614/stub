"use client";

import { useEffect, useState } from "react";
import { windowAt, type Rules } from "../lib/quarterly";

/** A transaction can need this long, so do not start one just before the window shuts. */
const TOO_LATE = 20;
/** The ledger's own clock runs a few seconds behind: just after opening, it still says shut. */
const TOO_SOON = 8;

/** Whether a cash-out sent now arrives while the fund buys, and the seconds until it can again. */
export function inTime(r: Rules, now: number): { can: boolean; wait: number } {
  const { open, changesIn } = windowAt(r, now);
  const into = open ? r.window - changesIn : -changesIn;
  const can = open && into >= TOO_SOON && changesIn > TOO_LATE;
  return { can, wait: can ? 0 : (into < TOO_SOON ? 0 : r.every) + TOO_SOON - into };
}

/** Seconds since 1970 by our server's clock, because a visitor's may be wrong. 0 until the page runs in a browser. */
export function useClock(): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    let off = 0;
    void fetch("/icon.svg", { method: "HEAD", cache: "no-store" }).then(
      (r) => {
        const wrong = Date.parse(r.headers.get("date") ?? "") - Date.now();
        if (Math.abs(wrong) > 3_000) off = wrong; // less is only the time the answer took
      },
      () => {},
    );
    const tick = () => setNow(Math.floor((Date.now() + off) / 1000));
    tick();
    const t = setInterval(tick, 1_000);
    return () => clearInterval(t);
  }, []);
  return now;
}
