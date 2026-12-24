// Who is stuck on Stellar: counts who holds each fund and bond token, at one ledger,
// from Stellar's public history archive. The rule is docs/measure/stuck-on-stellar.md.
// It only reads. It needs no key and sends nothing.
//
// Full run, about 5 GB of downloads:   npm run stuck
// Count our published ledger again:    npm run stuck -- --ledger <number>
// Small test, about 50 MB, no result:  npm run stuck -- --sample

import { mkdir, readFile as readText, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Account, Address, Asset, BASE_FEE, Contract, Keypair, TransactionBuilder, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { checkpoint, download, filesOf, latestCheckpoint, readFile, sizeOf } from "../lib/archive";
import { compare, type Line } from "../lib/compare";
import { LedgerState, type Held, type Watched } from "../lib/ledger-state";
import { patiently } from "../lib/patiently";
import { ISSUERS, NOT_CONFIRMED, confirm, type Token } from "../lib/stuck-tokens";

const SAMPLE = process.argv.includes("--sample");
/** The saved result that the website shows. */
const SAVED = "public/measure/stuck.json";
const asked = process.argv.indexOf("--ledger");
const AGAIN = asked > 0 ? Number(process.argv[asked + 1]) : null;
if (AGAIN !== null && !(AGAIN > 0 && AGAIN % 64 === 63)) {
  console.error("FAILED: --ledger needs a checkpoint, a number whose remainder is 63 when divided by 64");
  process.exit(1);
}
const SAMPLE_BYTES = 50_000_000;
const HORIZON = "https://horizon.stellar.org";
const PUBLIC = "Public Global Stellar Network ; September 2015";
const node = new rpc.Server("https://mainnet.sorobanrpc.com");

const USDC = "USDC-GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
const EURC = "EURC-GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2";
const CASH = [USDC, EURC, "XLM"];

/** Counted twice: from the archive, and from Stellar's free server. */
const CHECKED = ["USDY", "CETES", "BB1"];

class Failed extends Error {}
const sleep = (ms: number): Promise<void> => new Promise((f) => setTimeout(f, ms));
const pages = new Map<string, Promise<string>>();
function read(url: string, body?: string): Promise<string> {
  const id = url + (body ?? "");
  const get = async (): Promise<string> => {
    for (let i = 0; ; i++) {
      const r = await fetch(url, {
        headers: { "user-agent": "stub-measure/1.0", ...(body ? { "content-type": "application/json" } : {}) },
        signal: AbortSignal.timeout(30_000),
        ...(body ? { method: "POST", body } : {}),
      }).catch(() => null);
      if (r?.ok) return r.text();
      if (i >= 4 || (r && r.status >= 400 && r.status < 500 && r.status !== 429)) throw new Error(`${url} answered ${r?.status ?? "nothing"}`);
      await sleep(2000 * (i + 1));
    }
  };
  if (!pages.has(id)) pages.set(id, get());
  return pages.get(id)!;
}
const fresh = async <T>(url: string): Promise<T> => {
  pages.delete(url);
  return JSON.parse(await read(url)) as T;
};

interface HorizonAccount {
  account_id: string;
  balances: { asset_code?: string; asset_issuer?: string; balance: string; last_modified_ledger?: number }[];
}
const units = (s: string): bigint => BigInt(s.replace(".", ""));
/** Everyone with a trustline, from Stellar's free server, with the ledger of the last change. */
async function horizonLines(code: string, issuer: string): Promise<Map<string, Line>> {
  const all = new Map<string, Line>();
  let url = `${HORIZON}/accounts?asset=${code}:${issuer}&limit=200&order=asc`;
  for (;;) {
    const page = await fresh<{ _links: { next: { href: string } }; _embedded: { records: HorizonAccount[] } }>(url);
    for (const a of page._embedded.records) {
      const b = a.balances.find((x) => x.asset_code === code && x.asset_issuer === issuer)!;
      all.set(a.account_id, { amount: units(b.balance), changed: Number(b.last_modified_ledger) });
    }
    if (page._embedded.records.length < 200) return all;
    url = page._links.next.href;
  }
}

/** Issuers whose file could not be read or did not hold: listed as not confirmed. */
const refused: { name: string; why: string }[] = [];
async function tokensToday(now: Date): Promise<Token[]> {
  const lists = await Promise.all(
    ISSUERS.map(async (issuer) => {
      try {
        const list = await issuer.tokens({ read, now });
        for (const t of list) await confirm(t, read);
        return list;
      } catch (e) {
        const why = e instanceof Error ? e.message : String(e);
        console.log(`  NOT CONFIRMED today: ${issuer.name}: ${why}`);
        refused.push({ name: issuer.name, why: `its file could not be read or checked that day (${why})` });
        return [];
      }
    }),
  );
  const all = lists.flat();
  for (const code of CHECKED) {
    if (!all.some((t) => t.code === code)) throw new Failed(`${code} is needed for the check of the method`);
  }
  if (new Set(all.map((t) => t.contract)).size !== all.length) throw new Error("a token is listed twice");
  return all;
}

const contractFor = (name: string): string => {
  const [code, issuer] = name.split("-") as [string, string?];
  return (issuer ? new Asset(code, issuer) : Asset.native()).contractId(PUBLIC);
};

/** Waits for the next checkpoint, so that both counts are taken close together. */
async function nextCheckpoint(): Promise<number> {
  const now = async (): Promise<number> =>
    (await fresh<{ history_latest_ledger: number }>(`${HORIZON}/`)).history_latest_ledger;
  const ledger = Math.floor(((await now()) + 1) / 64) * 64 + 63;
  console.log(`waiting for checkpoint ledger ${ledger}`);
  while ((await now()) < ledger) await sleep(3000);
  return ledger;
}

/** Reads the archive files, newest first. A sample stops after about 50 MB. */
async function scan(state: LedgerState, live: string[], hot: string[]) {
  const dir = join(tmpdir(), `stuck-${process.pid}`);
  await mkdir(dir, { recursive: true });
  let bytes = 0;
  let files = 0;
  try {
    for (const [list, all] of [
      ["live", live],
      ["hot", hot],
    ] as const) {
      state.start(list);
      const budget = list === "live" ? SAMPLE_BYTES * 0.8 : SAMPLE_BYTES * 0.2;
      const chosen: { hash: string; size: number }[] = [];
      let sum = 0;
      for (const hash of all) {
        const size = await sizeOf(hash);
        if (SAMPLE && sum + size > budget) break;
        chosen.push({ hash, size });
        sum += size;
      }
      const path = (hash: string): string => join(dir, `${list}-${hash}`);
      let next: Promise<void> | null = null;
      for (const [i, f] of chosen.entries()) {
        await (next ?? download(f.hash, path(f.hash)));
        const after = chosen[i + 1];
        next = after ? download(after.hash, path(after.hash)) : null;
        next?.catch(() => {}); // reported when it is waited for
        const n = await readFile(path(f.hash), f.hash, (r) => state.read(r));
        await rm(path(f.hash));
        bytes += f.size;
        files++;
        if (f.size > 1e6) {
          console.log(`  ${list} ${f.hash.slice(0, 8)}  ${(f.size / 1e6).toFixed(1)} MB, ${n} records, hash ok`);
        }
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  return { bytes, files };
}

/** In a sample most balances are missing, so each one that was found is looked up. */
async function checkSample(state: LedgerState, tokens: Token[], ledger: number): Promise<void> {
  let same = 0;
  let later = 0;
  let wrong = 0;
  for (const [i, t] of tokens.entries()) {
    const found = [...state.holders(i)];
    for (const [who, h] of found.filter(([w]) => w.startsWith("G") && t.issuer).slice(0, 12)) {
      const a = await fresh<HorizonAccount>(`${HORIZON}/accounts/${who}`);
      const b = a.balances.find((x) => x.asset_code === t.code && x.asset_issuer === t.issuer);
      if (!b || Number(b.last_modified_ledger) > ledger) later++;
      else if (units(b.balance) === h.amount) same++;
      else wrong++;
    }
    const inContract = found.filter(([w, h]) => (w.startsWith("C") || !t.issuer) && !h.archived).slice(0, 12);
    if (inContract.length) {
      const keys = inContract.map(([who]) => balanceKey(t.contract, who));
      const { entries } = await patiently(() => node.getLedgerEntries(...keys));
      const now = new Map(
        entries.flatMap((e) => {
          if (e.val.type !== "contractData") return [];
          const [, who] = scValToNative(e.val.contractData.key) as [string, string];
          const v = scValToNative(e.val.contractData.val) as bigint | { amount: bigint };
          return [[who, { amount: typeof v === "bigint" ? v : v.amount, at: e.lastModifiedLedgerSeq ?? 0 }] as const];
        }),
      );
      for (const [who, h] of inContract) {
        const l = now.get(who);
        if (!l || l.at > ledger) later++;
        else if (l.amount === h.amount) same++;
        else wrong++;
      }
    }
  }
  console.log(`balances looked up on the live network: ${same} match, ${wrong} do not, ${later} changed since`);
  if (wrong || same < 20) throw new Failed(`${wrong} wrong balances, ${same} right`);
}
const balanceKey = (contract: string, who: string): xdr.LedgerKey =>
  xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contract).toScAddress(),
      key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Balance"), new Address(who).toScVal()]),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );

/** A pool of the Aquarius exchange, to test that pools are recognised. */
const A_POOL = "CBIDXEOPRWAICV2UHCPAPXEHOONVPHRKPBYRPWKKQTMX3VMDFS3DG3CW";
const wasms = new Map<string, boolean>();
/** True if the contract has a function that swaps tokens. */
async function swaps(contract: string): Promise<boolean> {
  const { entries } = await patiently(() => node.getLedgerEntries(new Contract(contract).getFootprint()));
  const v = entries[0]?.val;
  if (v?.type !== "contractData" || v.contractData.val.type !== "scvContractInstance") return false;
  const code = v.contractData.val.instance.executable;
  if (code.type !== "contractExecutableWasm") return false;
  const hash = Buffer.from(code.wasmHash.toXdr("raw") as never).toString("hex");
  if (!wasms.has(hash)) {
    const wasm = await patiently(() => node.getContractWasmByContractId(contract));
    const names = WebAssembly.Module.exports(new WebAssembly.Module(wasm as never)).map((x) => x.name);
    wasms.set(hash, names.includes("swap") || names.includes("exchange"));
  }
  return wasms.get(hash)!;
}

/** Asks a token for its total supply, if it has such a function. A question, not a transaction. */
async function supplyNow(contract: string): Promise<bigint | null> {
  const nobody = new Account(Keypair.random().publicKey(), "0");
  const question = new TransactionBuilder(nobody, { fee: BASE_FEE, networkPassphrase: PUBLIC })
    .addOperation(new Contract(contract).call("total_supply"))
    .setTimeout(60)
    .build();
  const answer = await patiently(() => node.simulateTransaction(question));
  if (!rpc.Api.isSimulationSuccess(answer) || !answer.result) return null;
  const n = scValToNative(answer.result.retval) as unknown;
  return typeof n === "bigint" ? n : null;
}

/** Dollars for one euro, pound and so on, from the European Central Bank. */
const ECB = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
async function dollars(): Promise<{ day: string; per: (currency: string) => number }> {
  const file = await read(ECB);
  const day = /time='([\d-]+)'/.exec(file)?.[1] ?? "";
  const rate = (c: string): number => {
    const r = c === "EUR" ? 1 : Number(new RegExp(`currency='${c}' rate='([\\d.]+)'`).exec(file)?.[1]);
    if (!r) throw new Error(`the central bank gives no rate for ${c}`);
    return r;
  };
  return { day, per: (c) => (c === "USD" ? 1 : rate("USD") / rate(c)) };
}

const decimal = (n: bigint, places: number): string => {
  const s = n.toString().padStart(places + 1, "0");
  return places ? `${s.slice(0, -places)}.${s.slice(-places)}` : s;
};

/** Holders, value and market of every token, from what the archive gave. */
async function measure(state: LedgerState, tokens: Token[]) {
  const fx = await dollars();
  const xlmPool = state.pools
    .filter((p) => p.a === "XLM" && p.b === USDC)
    .sort((x, y) => (x.reserveB > y.reserveB ? -1 : 1))[0];
  if (!xlmPool) throw new Failed("no XLM and USDC pool to value XLM with");
  const xlm = Number(xlmPool.reserveB) / Number(xlmPool.reserveA);
  const usd = (name: string, amount: bigint): number =>
    (Number(amount) / 1e7) * (name === "XLM" ? xlm : name === EURC ? fx.per("EUR") : 1);
  const cash = CASH.map((name, i) => ({ name, held: state.holders(tokens.length + i) }));

  const rows = [];
  for (const [i, t] of tokens.entries()) {
    const found = state.holders(i);
    const places = t.issuer ? 7 : (state.decimals.get(i) ?? NaN);
    const sum = [...found.values()].reduce((a, h) => a + h.amount, 0n);
    const supply = state.supply.get(i);
    let problem = "";
    if (!t.issuer && supply === undefined) {
      const now = await supplyNow(t.contract);
      if (now !== 0n || found.size > 0) problem = "the token stores no total supply to check against";
    }
    if (!t.issuer && supply !== undefined && supply !== sum) problem = `balances add up to ${sum}, the token says ${supply}`;
    if (!t.issuer && !problem && sum > 0n && Number.isNaN(places)) problem = "the token stores no decimals";

    const name = t.issuer ? `${t.code}-${t.issuer}` : "";
    const classicPools = state.pools.filter((p) => name && (p.a === name || p.b === name));
    const pools: { address: string; kind: "classic" | "contract"; tokens: string; dollars: number }[] = [];
    let inClassicPools = 0n;
    for (const p of classicPools) {
      const [mine, other, side] = p.a === name ? [p.reserveA, p.b, p.reserveB] : [p.reserveB, p.a, p.reserveA];
      if (mine === 0n) continue;
      inClassicPools += mine;
      pools.push({
        address: p.id,
        kind: "classic",
        tokens: decimal(mine, places),
        dollars: CASH.includes(other) ? usd(other, side) : 0,
      });
    }
    const contracts = [...found.keys()].filter((w) => w.startsWith("C"));
    let contractPools = 0;
    for (const c of contracts) {
      const money = cash.reduce((a, m) => a + usd(m.name, m.held.get(c)?.amount ?? 0n), 0);
      if (money === 0 || !(await swaps(c))) continue;
      contractPools++;
      pools.push({ address: c, kind: "contract", tokens: decimal(found.get(c)!.amount, places), dollars: money });
    }

    const perToken = t.price ? Number(t.price.value) * fx.per(t.price.currency) : null;
    const bids = state.bids
      .filter((b) => b.token === i && b.seller !== t.issuer && CASH.includes(b.pays))
      .map((b) => ({ by: b.seller, dollars: usd(b.pays, b.amount), price: usd(b.pays, 10_000_000n) / b.tokensPerUnit }))
      .filter((b) => perToken === null || b.price >= 0.9 * perToken);
    const inBids = bids.reduce((a, b) => a + b.dollars, 0);
    const inPools = pools.reduce((a, p) => a + p.dollars, 0);
    const waiting = inBids + inPools;
    const total = sum + inClassicPools;
    const count = (f: (w: string, h: Held) => boolean): number => [...found].filter(([w, h]) => f(w, h)).length;
    rows.push({
      code: t.code,
      name: t.name,
      issuedBy: t.issuedBy,
      issuer: t.issuer ?? null,
      contract: t.contract,
      confirmedBy: t.confirmedBy,
      holders: problem
        ? null
        : {
            accounts: count((w) => w.startsWith("G")),
            contracts: contracts.length - contractPools,
            pools: pools.length,
            archived: count((_w, h) => h.archived),
          },
      notMeasured: problem || null,
      tokens: problem ? null : total === 0n ? "0" : decimal(total, places),
      price: t.price,
      value:
        problem || !t.price || total === 0n ? null : ((Number(total) / 10 ** places) * Number(t.price.value)).toFixed(2),
      redemption: t.redemption,
      market: {
        result: waiting >= 1000 ? "yes" : waiting > 0 ? "thin" : "none",
        dollarsInBids: inBids.toFixed(2),
        dollarsInPools: inPools.toFixed(2),
        bids: bids.length,
        /** Without a published price we cannot leave out bids that are far too low. */
        anyPriceCounts: perToken === null,
        /** What the result rests on. Pools without USDC, EURC or XLM add nothing and are left out. */
        evidence: {
          pools: pools
            .filter((p) => p.dollars > 0)
            .sort((a, b) => b.dollars - a.dollars)
            .map((p) => ({ ...p, dollars: p.dollars.toFixed(2) })),
          bids: bids
            .sort((a, b) => b.price - a.price)
            .map((b) => ({ by: b.by, dollars: b.dollars.toFixed(2), dollarsPerToken: b.price.toPrecision(6) })),
        },
      },
    });
    console.log(
      `  ${t.code.padEnd(10)} ${problem ? `not measured: ${problem}` : JSON.stringify(rows.at(-1)!.holders)} market ${rows.at(-1)!.market.result}`,
    );
  }
  return { rows, rates: { source: ECB, day: fx.day, xlmInDollars: xlm.toFixed(6), xlmPool: xlmPool.id } };
}

const tally = (state: LedgerState, i: number) => {
  const all = [...state.holders(i)];
  return { addresses: all.length, units: all.reduce((a, [, h]) => a + h.amount, 0n).toString() };
};

/** The result on the website. Refuses another ledger, before anything big is downloaded. */
async function published(ledger: number) {
  const saved = JSON.parse(await readText(SAVED, "utf8")) as {
    ledger: { number: number };
    count: { code: string; contract: string; addresses: number; units: string }[];
  };
  if (saved.ledger.number !== ledger) throw new Failed(`${SAVED} is for ledger ${saved.ledger.number}, not ${ledger}`);
  return saved;
}

/** Counts our published ledger again and compares it with the file the website shows. */
async function countedBefore(state: LedgerState, tokens: Token[], ledger: number): Promise<void> {
  const saved = await published(ledger);
  let bad = 0;
  for (const s of saved.count) {
    const i = tokens.findIndex((t) => t.contract === s.contract);
    // An issuer can take a token off its list later. Then there is nothing to compare it with.
    const now = i < 0 ? null : tally(state, i);
    const ok = now !== null && now.addresses === s.addresses && now.units === s.units;
    if (!ok) bad++;
    console.log(`  ${ok ? "ok    " : "FAILED"} ${s.code}: ${now ? `${now.addresses} addresses, pools included` : "no longer listed by its issuer"}, published ${s.addresses}`);
  }
  if (bad || saved.count.length === 0) throw new Failed(`${bad} tokens differ from the published count`);
  console.log(`PASS: ledger ${ledger} counted again, ${saved.count.length} tokens, all the same`);
}

async function main(): Promise<void> {
  const started = Date.now();
  if (AGAIN !== null) await published(AGAIN);
  const tokens = await tokensToday(new Date());
  console.log(`${tokens.length} tokens confirmed by their issuers`);
  const watched: Watched[] = [
    ...tokens.map((t) => ({ code: t.code, issuer: t.issuer, contract: t.contract })),
    ...CASH.map((name) => ({ code: `cash ${name}`, contract: contractFor(name) })),
  ];

  const ledger = AGAIN ?? (SAMPLE ? await latestCheckpoint() : await nextCheckpoint());
  const horizon = new Map<string, Map<string, Line>>();
  if (!SAMPLE && AGAIN === null) {
    await Promise.all(
      CHECKED.map(async (code) => {
        const t = tokens.find((x) => x.code === code)!;
        horizon.set(code, await horizonLines(code, t.issuer!));
      }),
    );
    console.log("counted three classic tokens on Stellar's free server");
    for (let i = 0; (await latestCheckpoint()) < ledger; i++) {
      if (i > 60) throw new Error("the archive did not publish this ledger in time");
      await sleep(10_000);
    }
  }
  const at = await checkpoint(ledger);
  console.log(`ledger ${at.ledger}, closed ${at.closedAt}\n  hash ${at.hash}\n  the list of files matches the ledger's header`);
  const state = new LedgerState(watched);
  const { bytes, files } = await scan(state, filesOf(at.live), filesOf(at.hot));
  console.log(`read ${files} files, ${(bytes / 1e6).toFixed(0)} MB, ${state.records} records, every hash ok`);

  if (SAMPLE) {
    for (const [i, t] of tokens.entries()) {
      const all = [...state.holders(i)];
      const n = (f: (who: string, h: Held) => boolean): number => all.filter(([w, h]) => f(w, h)).length;
      if (all.length) {
        console.log(
          `  ${t.code.padEnd(10)} accounts ${n((w) => w[0] === "G")}, contracts ${n((w) => w[0] === "C")}, archived ${n((_w, h) => h.archived)}`,
        );
      }
    }
    await checkSample(state, tokens, ledger);
    if (!(await swaps(A_POOL)) || (await swaps(tokens.find((t) => !t.issuer)!.contract))) {
      throw new Failed("a pool is not told apart from a token");
    }
    console.log("the rest of the calculation, tried on the part that was read (not results):");
    await measure(state, tokens);
    console.log("SAMPLE PASS. These counts are not results: most files were not read.");
    return;
  }

  if (AGAIN !== null) return countedBefore(state, tokens, ledger);

  const checks = CHECKED.map((code) => ({
    code,
    ...compare(ledger, state.holders(tokens.findIndex((t) => t.code === code)), horizon.get(code)!),
  }));
  for (const c of checks) {
    console.log(
      `  ${c.ok ? "ok    " : "FAILED"} ${c.code}: archive ${c.archive}, free server ${c.horizon}, ` +
        `difference ${c.difference} (allowed ${c.allowed}); unchanged balances: ${c.same} match, ${c.wrong} do not; ` +
        `${c.changed} changed since (allowed ${c.changedAllowed})`,
    );
  }
  if (checks.some((c) => !c.ok)) throw new Failed("the two counts differ by more than was allowed");

  // Saved now, so that a failure in the market step does not lose the count.
  await mkdir("results", { recursive: true });
  const partial = `results/stuck-${ledger}-incomplete.json`;
  await writeFile(
    partial,
    `${JSON.stringify({ incomplete: "holders only, no value or market", ledger: at.ledger, hash: at.hash, check: checks, holders: tokens.map((t, i) => ({ code: t.code, contract: t.contract, ...tally(state, i) })) }, null, 2)}\n`,
  );

  const { rows, rates } = await measure(state, tokens);
  const result = {
    rule: "docs/measure/stuck-on-stellar.md",
    command: "npm run stuck",
    ledger: { number: at.ledger, closedAt: at.closedAt, hash: at.hash },
    measuredAt: new Date().toISOString(),
    commit: process.env.GITHUB_SHA ?? null,
    archive: { files, bytes, records: state.records },
    check: checks,
    rates,
    count: tokens.map((t, i) => ({ code: t.code, contract: t.contract, ...tally(state, i) })),
    nobodyHolds: rows.filter((r) => r.tokens === "0").map((r) => r.code),
    notConfirmed: [...NOT_CONFIRMED, ...refused],
    tokens: rows,
  };
  const file = `results/stuck-${ledger}.json`;
  await writeFile(file, `${JSON.stringify(result, null, 2)}\n`);
  await rm(partial);
  console.log(`PASS: wrote ${file} in ${((Date.now() - started) / 60_000).toFixed(1)} minutes`);
}

main().catch((e: unknown) => {
  console.error("FAILED:", e instanceof Error ? (e instanceof Failed ? e.message : e.stack) : e);
  process.exit(1);
});
