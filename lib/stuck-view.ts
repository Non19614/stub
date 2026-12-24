// Turns our saved count (public/measure/stuck.json) into what the page shows.
// Every number on the page comes from that file. None is typed into the page.

import saved from "../public/measure/stuck.json";

export type Row = (typeof saved.tokens)[number];
export const RESULT = saved;

const held = saved.tokens.filter((t) => t.tokens !== "0");
const byValue = (a: Row, b: Row): number => addresses(b) - addresses(a);
const kind = (k: string): Row[] => held.filter((t) => t.redemption.kind === k).sort(byValue);

/** Accounts and contracts that hold the token. Pools are a market, not a holder. */
export function addresses(t: Row): number {
  return t.holders ? t.holders.accounts + t.holders.contracts : 0;
}
export const LOCKED = kind("locked");
export const OPEN = kind("open");
export const SCHEDULE = kind("schedule");
export const EMPTY = saved.tokens.filter((t) => t.tokens === "0");
export const COUNTED = held.length;

export const whole = (n: number): string => n.toLocaleString("en-GB");
export const waiting = (t: Row): number => Number(t.market.dollarsInBids) + Number(t.market.dollarsInPools);

const money = (n: number, currency: string): string =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...(n >= 1_000_000
      ? { notation: "compact" as const, compactDisplay: "long" as const, maximumSignificantDigits: 3 }
      : { maximumFractionDigits: 0 }),
  }).format(n);

export function buyers(t: Row): string {
  const n = waiting(t);
  if (n === 0) return "None";
  return n < 1 ? "Under $1" : money(n, "USD");
}
export const value = (t: Row): string => (t.value && t.price ? money(Number(t.value), t.price.currency) : "Not published");

export const day = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
const short = (iso: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));

/** Which day a price is for. Some funds put out a price for a day still to come, before a holiday. */
export function priceDay(t: Row): string {
  if (!t.price) return "";
  if (Number.isNaN(Date.parse(t.price.at))) return "no price date given";
  const early = t.price.at.slice(0, 10) > saved.ledger.closedAt.slice(0, 10);
  const published = "published" in t.price ? t.price.published : undefined;
  if (early && published) return `price for ${short(t.price.at)}, put out ${short(published)}`;
  return `price of ${short(t.price.at)}`;
}
export const explorer = (t: Row): string =>
  `https://stellar.expert/explorer/public/${t.issuer ? `asset/${t.code}-${t.issuer}` : `contract/${t.contract}`}`;
export const COMMAND = `npm run stuck -- --ledger ${saved.ledger.number}`;
