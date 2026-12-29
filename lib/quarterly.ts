// The test fund that lets out a few shares each quarter: contracts/quarterly. What the
// clock says, what it still pays, and to whom. Safe for the browser.

import live from "../deployment.json";
import { UNIT } from "./demo";
import type { Deployment } from "./deploy";
import { splitOver } from "./quote";
import { addr, nativeToScVal, view, type xdr } from "./stellar";

/** Empty if this site has none. */
export const QUARTERLY: string = (live as Deployment).quarterlyFund ?? "";
/** The same code pays the lenders' pool, in another money: lib/pool.ts. */
const SLOW = [QUARTERLY, (live as Deployment).poolFund ?? ""].filter(Boolean);
export const isQuarterly = (fund: string): boolean => SLOW.includes(fund);

/** On testnet a quarter is a minute and a half, so that a visitor can see three of them. */
export const QUARTER = { every: 90, window: 60, limit: 40n * UNIT, priceBps: 10_000n } as const;

/** The rules, for the contract's constructor. They can never be changed afterwards. */
export const quarterlyRules = (shares: string, cash: string, start: number): xdr.ScVal =>
  nativeToScVal(
    {
      cash,
      every: BigInt(QUARTER.every),
      limit: QUARTER.limit,
      price_bps: QUARTER.priceBps,
      shares,
      start: BigInt(start),
      window: BigInt(QUARTER.window),
    },
    {
      type: {
        cash: ["symbol", "address"],
        every: ["symbol", "u64"],
        limit: ["symbol", "i128"],
        price_bps: ["symbol", "i128"],
        shares: ["symbol", "address"],
        start: ["symbol", "u64"],
        window: ["symbol", "u64"],
      },
    },
  );

export interface Rules {
  start: number;
  every: number;
  window: number;
  limit: bigint;
  priceBps: bigint;
}
export async function readRules(fund: string): Promise<Rules> {
  const r = (await view(fund, "rules")) as Record<string, bigint>;
  return {
    start: Number(r.start),
    every: Number(r.every),
    window: Number(r.window),
    limit: BigInt(r.limit!),
    priceBps: BigInt(r.price_bps!),
  };
}
/** Shares this holder may still hand in now. 0 while the window is shut. */
export const readRoom = async (fund: string, holder: string): Promise<bigint> =>
  BigInt((await view(fund, "room", addr(holder))) as bigint);

/** Whether the window is open at `now`, and the seconds until that changes. */
export function windowAt(r: Rules, now: number): { open: boolean; changesIn: number } {
  if (now < r.start) return { open: false, changesIn: r.start - now };
  const into = (now - r.start) % r.every;
  return into < r.window ? { open: true, changesIn: r.window - into } : { open: false, changesIn: r.every - into };
}

export const quarterOf = (r: Rules, now: number): number => Math.floor((now - r.start) / r.every);
/** What this page has cashed out itself: what was left of that quarter's shares afterwards. */
export interface Used {
  quarter: number;
  room: bigint;
}
/** What the fund says is left, or what this page knows if the answer is older than that. */
export const roomLeft = (seen: { rules: Rules; room: bigint }, used: Used | null, now: number): bigint =>
  used && used.quarter === quarterOf(seen.rules, now) && used.room < seen.room ? used.room : seen.room;

export interface Payment {
  shares: bigint;
  buyer: bigint;
  stub: bigint;
}
/**
 * What each coming quarter pays, if the buyer asks for all they can: the buyer first,
 * until nothing is owed, then the split. `room` is what this quarter still takes.
 */
export function payments(r: Rules, left: bigint, owed: bigint, sellerBps: number, room = 0n): Payment[] {
  const out: Payment[] = [];
  for (let first = room > 0n ? room : r.limit; left > 0n; first = r.limit) {
    const shares = left < first ? left : first;
    const pays = (shares * r.priceBps) / 10_000n;
    const { buyer, seller } = splitOver(pays, owed, sellerBps);
    out.push({ shares, buyer, stub: seller });
    owed = pays < owed ? owed - pays : 0n;
    left -= shares;
  }
  return out;
}
