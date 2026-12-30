// 23 real funds that sold everything and paid their holders back: what each one said a share
// was worth before that, and what it then paid. US dollars per share, from filings with the US
// regulator (SEC). The rules for choosing them are
// docs/measure/ten-funds.md and docs/measure/guarantee.md. Safe for the browser.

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
  /** The page links to the last one, so that one shows the amount. */
  paidSources: readonly string[];
  /** Its holders voted after 2022: outside the window as first written. */
  added?: true;
}

/** The first ten. */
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

/** The second test: other funds, looked up after the first test had failed. */
export const MORE: readonly RealFund[] = [
  {
    name: "American Realty Capital Healthcare Trust III",
    said: "17.64",
    day: "2017-07-18",
    saidSource: `${SEC}/1609234/000160923418000014/hctiii930201810-q.htm`,
    paid: "18.04", // 15.75 + 2.29
    paidSources: [`${SEC}/1609234/000114420419012516/tv515602_ex99-1.htm`],
  },
  {
    name: "CNL Healthcare Properties II",
    said: "9.92",
    day: "2018-12-31",
    saidSource: `${SEC}/1648383/000156459019031150/chpii-10q_20190630.htm`,
    paid: "9.32",
    paidSources: [`${SEC}/1648383/000119312520082425/d878278d8k.htm`],
  },
  {
    name: "CNL Lifestyle Properties",
    said: "2.10",
    day: "2016-12-06",
    saidSource: `${SEC}/1045450/000119312517009951/d284269ds4a.htm`,
    paid: "2.33", // 2.17, mostly in listed shares, + 0.16
    paidSources: [`${SEC}/0001261159/000119312517366112/d496885dex992.htm`],
  },
  {
    name: "NorthStar/RXR New York Metro",
    said: "8.49",
    day: "2018-05-10",
    saidSource: `${SEC}/0001603671/000160367118000044/rxr0331201810-q.htm`,
    paid: "9.1877",
    paidSources: [`${SEC}/0001603671/000160367118000078/nsrxr8-k10222018.htm`],
  },
  {
    name: "Guggenheim Credit Income Fund 2019",
    said: "22.67",
    day: "2020-12-31",
    saidSource: `${SEC}/1618694/000161869421000014/ex991feedersoverview-2020.htm`,
    paid: "22.57", // at least: what it had declared by 15 May 2025. A last payment, if any, was due in August
    paidSources: [`${SEC}/1618696/000182126825000121/gug89017gcif2019.htm`, `${SEC}/1618696/000139834425009690/fp0093661-2_ex991.htm`],
  },
  {
    name: "Rodin Income Trust",
    said: "23.18",
    day: "2022-08-10",
    saidSource: `${SEC}/1664780/000156459022029073/rit-10q_20220630.htm`,
    paid: "22.52",
    paidSources: [`${SEC}/1664780/000095017022026687/rit-20221212.htm`],
  },
  {
    name: "Inland Residential Properties Trust",
    said: "23.15",
    day: "2018-02-02",
    saidSource: `${SEC}/0001595627/000089262618000018/iresi-8k20180203.htm`,
    paid: "20.93", // 4.53 + 8.59 + 7.81
    paidSources: [`${SEC}/1595627/000089262619000058/iresi-8k20190404.htm`, `${SEC}/1595627/000089262619000098/iresi-8k20190916.htm`],
  },
  {
    name: "Industrial Income Trust",
    said: "11.04",
    day: "2015-01-22",
    saidSource: `${SEC}/1464720/000119312515068923/d840571d10k.htm`,
    paid: "11.1109", // 10.56 + 0.5509
    paidSources: [`${SEC}/1625941/000104746919004916/a2237619zs-11a.htm`, `${SEC}/0001464720/000110465917074625/a17-28796_18k.htm`],
  },
  {
    name: "Industrial Property Trust",
    said: "12.33",
    day: "2018-11-30",
    saidSource: `${SEC}/1558441/000104746919004824/a2239522zex-99_1.htm`,
    paid: "13.72", // 12.54 + 1.18
    paidSources: [`${SEC}/1558441/000110465920085254/tm2025020d1_ex99-2.htm`],
  },
  {
    name: "Behringer Harvard Short-Term Opportunity Fund I",
    said: "1.93",
    day: "2012-12-14",
    saidSource: `${SEC}/0001179351/000114420412068031/v330319_8k.htm`,
    paid: "1.19", // nothing in 2013 and 2014, then 1.19
    paidSources: [`${SEC}/0001179351/000114420415018566/v404269_10k.htm`, "http://pdf.secdatabase.com/2964/0001144204-15-068990.pdf"],
  },
  {
    name: "Behringer Harvard Mid-Term Value Enhancement Fund I",
    said: "5.05",
    day: "2011-01-14",
    saidSource: "https://last10k.com/sec-filings/1179352/0001144204-11-022435.htm",
    paid: "4.63", // 1.22 + 0.38 + 3.03
    paidSources: [`${SEC}/0001179352/000114420412018118/v307026_10k.htm`, `${SEC}/0001179352/000114420414038748/v381858_8k.htm`],
  },
  {
    name: "Moody National REIT II",
    said: "17.25",
    day: "2024-03-26",
    saidSource: `${SEC}/1615222/000199937124007223/ex99-1.htm`,
    paid: "0", // it expected about 0, and none of its filings shows a payment
    paidSources: [`${SEC}/1615222/000199937126007167/0001999371-26-007167-index.htm`, `${SEC}/1615222/000199937125017888/mnrtii-10q_093025.htm`],
  },
  {
    name: "BRIX REIT",
    said: "0.32",
    day: "2020-05-22",
    saidSource: `${SEC}/1723028/000172302822000003/brixreit-2022328x1ufinalli.htm`,
    paid: "0.74",
    paidSources: [`${SEC}/1723028/000172302822000003/brixreit-2022328x1ufinalli.htm`],
  },
];
export const ALL: readonly RealFund[] = [...FUNDS, ...MORE];
/** BRIX paid more than twice what it had said, and lifts every total. This is all of them without it. */
export const CAREFUL: readonly RealFund[] = ALL.filter((f) => f.name !== "BRIX REIT");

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
/** What selling to the pool cost the sellers against waiting, and when their money came. */
export function sellersSay(s: Sum): string {
  const change = (Number(s.seller - s.waited) / Number(s.waited)) * 100;
  const about = `about ${Math.abs(change).toFixed(0)}%`;
  const first =
    Math.abs(change) < 0.5
      ? "Selling to Stub changed little for these sellers overall"
      : change < 0
        ? `Selling to Stub cost these sellers ${about} overall`
        : `Selling to Stub left these sellers ${about} better off overall`;
  return `${first}, and ${s.put * 2n > s.seller ? "most" : "less than half"} of the money came on day one.`;
}
/** A percentage with its sign, to one place. */
export const percent = (n: number): string => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(1)}%`;
/** What the lenders made or lost, in percent of what they paid. */
export const made = (s: Sum): number => (Number(s.lenders) / Number(s.put)) * 100;
