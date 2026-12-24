// Compares holders counted from the archive with Stellar's free server, a few minutes
// later. The differences allowed are in docs/measure/stuck-on-stellar.md.

import type { Held } from "./ledger-state";

export interface Line {
  amount: bigint;
  /** The ledger in which this balance last changed. */
  changed: number;
}

export function compare(ledger: number, ours: Map<string, Held>, theirs: Map<string, Line>) {
  const accounts = new Map([...ours].filter(([who]) => who.startsWith("G")));
  const horizon = [...theirs.values()].filter((l) => l.amount > 0n).length;
  let same = 0;
  let wrong = 0;
  let changed = 0;
  for (const [who, l] of theirs) {
    if (l.changed > ledger) changed++;
    else if ((accounts.get(who)?.amount ?? 0n) === l.amount) same++;
    else wrong++;
  }
  // Not on the free server any more: closed after our ledger.
  for (const who of accounts.keys()) if (!theirs.has(who)) changed++;
  const allowed = Math.max(3, Math.floor(horizon * 0.005));
  const changedAllowed = Math.max(3, Math.floor(horizon * 0.05));
  const difference = Math.abs(accounts.size - horizon);
  const ok = wrong === 0 && difference <= allowed && changed <= changedAllowed;
  return { archive: accounts.size, horizon, difference, allowed, same, wrong, changed, changedAllowed, ok };
}
