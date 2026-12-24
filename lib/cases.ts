// Real funds where somebody outside offered cash for the shares. All amounts are US
// dollars per share. Each comes from a filing with the US regulator (SEC), linked
// here. Checked on 24 December 2026.

const SEC = "https://www.sec.gov/Archives/edgar/data";

export interface Fact {
  /** As the filing writes it. */
  amount: string;
  /** The day it was paid, or for an offer the day it is known from. */
  day: string;
  source: string;
}

/** A fund that has finished: everything paid, and all shares cancelled. */
export const FINISHED = {
  fund: "KBS Legacy Partners Apartment REIT",
  what: "a US fund that owned apartment buildings",
  offer: {
    by: "MacKenzie Realty Capital",
    amount: "6.19",
    // The date of the fund's letter about it. We found no date for its close.
    day: "2017-09-28",
    source: `${SEC}/0001469822/000146982217000055/kbslegacy8kexhibit991.htm`,
  },
  paid: [
    { amount: "4.05", day: "2017-12-27", source: `${SEC}/0001469822/000146982218000002/kbslegacy8kexhibit991.htm` },
    { amount: "4.16", day: "2018-04-30", source: `${SEC}/0001469822/000146982218000020/kbslegacy8k.htm` },
    { amount: "0.26492767", day: "2018-12-20", source: `${SEC}/0001469822/000119312518354720/d676414d8k.htm` },
  ] satisfies Fact[],
} as const;

/** A fund that is still paying its holders back. */
export const UNFINISHED = {
  fund: "Blue Owl Capital Corporation II",
  offer: { by: "Cox Capital Partners", amount: "3.80", day: "2026-04-24", source: `${SEC}/0001655887/000121390026048081/ea0279756-06.htm` },
  paid: [
    { amount: "0.62", day: "2026-07-22", source: `${SEC}/1655887/000119312526308994/d171794d8k.htm` },
    { amount: "0.62", day: "2026-10-21", source: `${SEC}/1655887/000165588726000021/obdc-20261015.htm` },
  ] satisfies Fact[],
} as const;

/** A fund whose shares were cancelled in bankruptcy. */
export const FAILED = {
  fund: "Hospitality Investors Trust",
  offer: { by: "MacKenzie", amount: "7.05", day: "2018-06-15", source: `${SEC}/0001583077/000117494718000810/c493913_8k.htm` },
  ended: { day: "2021-06-30", mostLater: "6.00", source: `${SEC}/1583077/000110465921087898/tm2120973d1_8k.htm` },
} as const;
