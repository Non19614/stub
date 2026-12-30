// Ten real funds that sold everything and paid their holders back: what each one said a share
// was worth before that, and what it then paid. US dollars per share, from filings with the US
// regulator (SEC). The rule for choosing them is docs/measure/ten-funds.md. Safe for the browser.

import { endingFor, type Chosen } from "./own";
import { ONE_PRESS } from "./pool";

const SEC = "https://www.sec.gov/Archives/edgar/data";

export interface RealFund {
  name: string;
  /** The last value the fund stated before its holders voted to close it, and the day. */
  said: string;
  day: string;
  saidSource: string;
  /** Every payment after that vote, added up. */
  paid: string;
  paidSources: readonly string[];
  /** Its holders voted after 2022: outside the window as first written. */
  added?: true;
}

export const FUNDS: readonly RealFund[] = [
  {
    name: "CNL Growth Properties",
    said: "8.65",
    day: "2016-01-21",
    saidSource: `${SEC}/0001452168/000119312516439788/d43298d8k.htm`,
    paid: "10.00", // 2.35 + 2.30 + 5.35
    paidSources: [`${SEC}/0001452168/000119312516694071/d243731dex991.htm`, `${SEC}/0001452168/000119312517312776/d476992dex992.htm`],
  },
  {
    name: "KBS Legacy Partners Apartment REIT",
    said: "8.35",
    day: "2017-04-11",
    saidSource: `${SEC}/1469822/000146982218000011/kbslegacy201710k.htm`,
    paid: "8.47492767", // 4.05 + 4.16 + 0.26492767
    paidSources: [
      `${SEC}/0001469822/000146982218000002/kbslegacy8kexhibit991.htm`,
      `${SEC}/0001469822/000146982218000020/kbslegacy8k.htm`,
      `${SEC}/0001469822/000119312518354720/d676414d8k.htm`,
    ],
  },
  {
    name: "Hines REIT",
    said: "6.65",
    day: "2015-09-16",
    saidSource: "https://capedge.com/filing/1262959/0001262959-15-000031/8K",
    paid: "6.57",
    paidSources: [`${SEC}/1585101/000162828025043414/hgitseptember2025posam.htm`],
  },
  {
    name: "Global Income Trust",
    said: "7.43",
    day: "2015-01-20",
    saidSource: `${SEC}/0001459241/000119312515015126/d854870dex992.htm`,
    paid: "7.01",
    paidSources: [`${SEC}/0001459241/000119312515405948/d107091d8k.htm`],
  },
  {
    name: "KBS Real Estate Investment Trust",
    said: "3.65",
    day: "2016-10-05",
    saidSource: `${SEC}/1330622/000133062217000015/kbsriq4201610k.htm`,
    paid: "3.42386814", // 1.00 + 2.40 + 0.02386814
    paidSources: [
      `${SEC}/0001330622/000133062217000013/kbsri8k.htm`,
      `${SEC}/0001330622/000133062217000055/kbsri8k.htm`,
      `${SEC}/0001330622/000119312518354714/d679544d8k.htm`,
    ],
  },
  {
    name: "Hines Global REIT",
    said: "9.04",
    day: "2018-02-26",
    saidSource: `${SEC}/0001453818/000145381818000021/hgr_0331201810-q.htm`,
    // 15.14 in all, less 5.64 of ordinary dividends and 1.17 paid back before the vote.
    paid: "8.33",
    paidSources: [`${SEC}/1453818/000145381822000010/ex9922022octhgrinvestorlet.htm`, `${SEC}/0001453818/000145381818000046/hgr_0630201810-q.htm`],
  },
  {
    name: "KBS Real Estate Investment Trust II",
    said: "3.79",
    day: "2019-11-13",
    saidSource: "https://capedge.com/filing/1411059/0001411059-20-000017/KBRS-10K-2019FY",
    paid: "2.83433444", // 0.75 + 0.25 + 0.40 + 0.50 + 0.20 + 0.73433444
    paidSources: ["https://capedge.com/filing/1411059/0001411059-23-000032/10K-2022FY", `${SEC}/1411059/000141105923000043/0001411059-23-000043.txt`],
  },
  {
    name: "Behringer Harvard Opportunity REIT I",
    said: "3.58",
    day: "2014-11-10",
    saidSource: `${SEC}/0001308711/000162828016012786/behringerreiti_12312015-10k.htm`,
    paid: "1.90",
    paidSources: [`${SEC}/0001308711/000114420418043999/tv500866_8k.htm`],
  },
  {
    name: "KBS Growth & Income REIT",
    said: "1.16",
    day: "2022-12-15",
    saidSource: `${SEC}/1631256/000163125623000036/kbsgi-20230630.htm`,
    paid: "0.12048602",
    paidSources: [`${SEC}/1631256/000119312524187471/d782047d8ka.htm`],
    added: true,
  },
  {
    name: "Strategic Realty Trust",
    said: "1.91",
    day: "2022-12-28",
    saidSource: "https://capedge.com/filing/1446371/0001446371-22-000044/SGIC-8K",
    paid: "0.148873824",
    paidSources: [`${SEC}/1446371/000144637125000004/srtr-20250226.htm`],
    added: true,
  },
];

/** A decimal amount as a whole number of billionths. */
function parts(s: string): bigint {
  const [whole, rest = ""] = s.split(".");
  if (!/^\d+$/.test(whole!) || !/^\d{0,9}$/.test(rest)) throw new Error(`not an amount: ${s}`);
  return BigInt(whole! + rest.padEnd(9, "0"));
}

/** What the fund paid, as a part of what it had said, in billionths. */
export const kept = (f: RealFund): bigint => (parts(f.paid) * 1_000_000_000n) / parts(f.said);

/** To the nearest cent. The amounts are estimates, not payments, so nothing is cut off. */
export const near = (n: bigint): string => (Number(n < 0n ? -n : n) / 10_000_000).toFixed(2);

export interface Outcome {
  waited: bigint;
  /** Cash and stub together. */
  seller: bigint;
  lenders: bigint;
}
/** Shares that the fund said were worth 10.00, sold to a pool with these terms. Before interest. */
export function outcome(f: RealFund, c: Chosen): Outcome {
  const waited = (ONE_PRESS * kept(f)) / 1_000_000_000n;
  const cash = (ONE_PRESS * BigInt(c.pay)) / 100n;
  const stub = waited > cash ? ((waited - cash) * BigInt(c.share)) / 100n : 0n;
  return { waited, seller: cash + stub, lenders: waited - cash - stub };
}
export interface Sum extends Outcome {
  /** What the lenders paid in all. */
  put: bigint;
  losing: number;
  count: number;
}
export function sumOf(funds: readonly RealFund[], c: Chosen): Sum {
  const s: Sum = { waited: 0n, seller: 0n, lenders: 0n, put: 0n, losing: 0, count: funds.length };
  for (const f of funds) {
    const o = outcome(f, c);
    s.waited += o.waited;
    s.seller += o.seller;
    s.lenders += o.lenders;
    s.put += endingFor(ONE_PRESS, c, 0).cash;
    if (o.lenders < 0n) s.losing++;
  }
  return s;
}
/** A percentage with its sign, to one place. */
export const percent = (n: number): string => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(1)}%`;
/** What the lenders made or lost, in percent of what they paid. */
export const made = (s: Sum): number => (Number(s.lenders) / Number(s.put)) * 100;
