// Fails the build if a secret key, or the server code that uses one, is in the
// files sent to the browser. Runs after `next build`. Never prints what it found.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { StrKey } from "@stellar/stellar-sdk";

const DIRS = [".next/static", "public"];
/** Page HTML and data that Next.js writes at build time are public as well. */
const PAGES = ".next/server/app";

if (!process.env.ISSUER_SECRET && existsSync(".env")) process.loadEnvFile(".env");
const secret = process.env.ISSUER_SECRET;

const files = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name))
    : [];

const all = [
  ...DIRS.flatMap(files),
  ...files(PAGES).filter((f) => /\.(html|rsc|body|txt)$/.test(f)),
];
if (!all.some((f) => f.endsWith(".js"))) {
  console.error("Key check FAILED: no browser files found. Run it after next build.");
  process.exit(1);
}
const bad: string[] = [];
for (const f of all) {
  const text = readFileSync(f, "latin1");
  if (secret && text.includes(secret)) bad.push(`${f}: the issuer secret`);
  if (text.includes("ISSUER_SECRET")) bad.push(`${f}: the name ISSUER_SECRET`);
  const seeds = text.match(/(?<![A-Z2-7])S[A-Z2-7]{55}(?![A-Z2-7])/g) ?? [];
  if (seeds.some((s) => StrKey.isValidEd25519SecretSeed(s))) bad.push(`${f}: a secret key`);
}
if (bad.length) {
  console.error(`Key check FAILED:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log(`Key check passed: no secret key in ${all.length} browser files.`);
