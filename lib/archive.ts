// Reads Stellar's public history archive: the whole ledger at one checkpoint.
// A checkpoint is a list of files ("buckets"), newest first. The same balance can
// be in several files, and only the newest one counts. Read-only.

import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { rm } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip, gunzipSync } from "node:zlib";

export const ARCHIVE = "https://history.stellar.org/prd/core-live/core_live_001";
const NONE = "0".repeat(64);

interface Level {
  curr: string;
  snap: string;
}
export interface Checkpoint {
  ledger: number;
  hash: string;
  closedAt: string;
  live: Level[];
  hot: Level[];
}

const sha = (...parts: Uint8Array[]): Buffer => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p);
  return h.digest();
};
const get = async (path: string): Promise<Response> => {
  for (let i = 0; ; i++) {
    const r = await fetch(`${ARCHIVE}/${path}`).catch(() => null);
    if (r?.ok) return r;
    if (i >= 4) throw new Error(`the archive did not give ${path}: ${r?.status ?? "no answer"}`);
    await new Promise((f) => setTimeout(f, 2000 * (i + 1)));
  }
};
const folders = (hex: string): string => `${hex.slice(0, 2)}/${hex.slice(2, 4)}/${hex.slice(4, 6)}`;
const hex8 = (n: number): string => n.toString(16).padStart(8, "0");

/** Records in these files are a length, with its top bit set, then the bytes. */
export function* records(buf: Buffer): Generator<Buffer> {
  for (let at = 0; at < buf.length; ) {
    const n = buf.readUInt32BE(at) & 0x7fffffff;
    yield buf.subarray(at + 4, at + 4 + n);
    at += 4 + n;
  }
}

export const latestCheckpoint = async (): Promise<number> =>
  Number(((await (await get(".well-known/stellar-history.json")).json()) as { currentLedger: number }).currentLedger);

/** The hash that a ledger's header must contain for these files to be its state. */
export function bucketListHash(live: Level[], hot: Level[]): string {
  const one = (levels: Level[]): Buffer =>
    sha(...levels.map((l) => sha(Buffer.from(l.curr, "hex"), Buffer.from(l.snap, "hex"))));
  return sha(one(live), one(hot)).toString("hex");
}

/** Finds a checkpoint and proves that its list of files belongs to that ledger. */
export async function checkpoint(ledger: number): Promise<Checkpoint> {
  const hex = hex8(ledger);
  const state = (await (await get(`history/${folders(hex)}/history-${hex}.json`)).json()) as {
    currentLedger: number;
    currentBuckets: Level[];
    hotArchiveBuckets: Level[];
  };
  if (state.currentLedger !== ledger) throw new Error("the archive answered for another ledger");
  const pack = gunzipSync(
    Buffer.from(await (await get(`ledger/${folders(hex)}/ledger-${hex}.xdr.gz`)).arrayBuffer()),
  );
  // Each record: the header's hash (32 bytes), the header, then 4 bytes.
  // In the header: version 4, previous hash 32, transaction set hash 32, close time 8.
  const last = [...records(pack)].pop();
  if (!last) throw new Error("no ledger header");
  const hash = last.subarray(0, 32);
  const header = last.subarray(32, last.length - 4);
  if (!sha(header).equals(hash)) throw new Error("the ledger header does not match its hash");
  const want = bucketListHash(state.currentBuckets, state.hotArchiveBuckets);
  const at = header.indexOf(Buffer.from(want, "hex"));
  // The bucket list hash is followed by the ledger's own number.
  if (at < 0 || header.readUInt32BE(at + 32) !== ledger) {
    throw new Error("the list of files does not match the ledger header");
  }
  return {
    ledger,
    hash: hash.toString("hex"),
    closedAt: new Date(Number(header.readBigUInt64BE(68)) * 1000).toISOString(),
    live: state.currentBuckets,
    hot: state.hotArchiveBuckets,
  };
}

/** The files, newest first, without the empty ones. */
export const filesOf = (levels: Level[]): string[] =>
  levels.flatMap((l) => [l.curr, l.snap]).filter((h) => h !== NONE);

const pathOf = (hash: string): string => `bucket/${folders(hash)}/bucket-${hash}.xdr.gz`;
export async function sizeOf(hash: string): Promise<number> {
  const r = await fetch(`${ARCHIVE}/${pathOf(hash)}`, { method: "HEAD" });
  return Number(r.headers.get("content-length"));
}
export async function download(hash: string, to: string): Promise<void> {
  for (let i = 0; ; i++) {
    try {
      const r = await get(pathOf(hash));
      await pipeline(Readable.fromWeb(r.body as never), createWriteStream(to));
      return;
    } catch (e) {
      await rm(to, { force: true });
      if (i >= 3) throw e;
    }
  }
}

/** Calls `each` for every record of a downloaded file, then checks the file's hash. */
export async function readFile(
  file: string,
  hash: string,
  each: (record: Buffer) => void,
): Promise<number> {
  const h = createHash("sha256");
  let rest: Buffer = Buffer.alloc(0);
  let count = 0;
  const stream = createReadStream(file, { highWaterMark: 1 << 20 }).pipe(
    createGunzip({ chunkSize: 1 << 20 }),
  );
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    h.update(chunk);
    const buf = rest.length ? Buffer.concat([rest, chunk]) : chunk;
    let at = 0;
    while (at + 4 <= buf.length) {
      const n = buf.readUInt32BE(at) & 0x7fffffff;
      if (at + 4 + n > buf.length) break;
      each(buf.subarray(at + 4, at + 4 + n));
      count++;
      at += 4 + n;
    }
    rest = Buffer.from(buf.subarray(at));
  }
  if (rest.length) throw new Error(`file ${hash} ends in the middle of a record`);
  if (h.digest("hex") !== hash) throw new Error(`file ${hash} does not match its hash`);
  return count;
}
