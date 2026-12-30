// Creates the demo's testnet issuer key straight into .env. The secret is never
// printed. Run once: npm run key:issuer

import { appendFileSync, chmodSync, existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { Keypair } from "@stellar/stellar-sdk";

const FILE = ".env";
const NAME = "ISSUER_SECRET";

try {
  execFileSync("git", ["check-ignore", "-q", FILE]);
} catch {
  console.error(`${FILE} is not ignored by git. Nothing was written.`);
  process.exit(1);
}
const current = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
if (new RegExp(`^${NAME}=.`, "m").test(current)) {
  console.error(`${NAME} is already in ${FILE}. Nothing was changed.`);
  process.exit(1);
}
const key = Keypair.random();
const gap = current && !current.endsWith("\n") ? "\n" : "";
appendFileSync(FILE, `${gap}${NAME}=${key.secret()}\n`, { mode: 0o600 });
chmodSync(FILE, 0o600);
console.log(`Wrote ${NAME} to ${FILE} (testnet only).`);
console.log(`Public address: ${key.publicKey()}`);
console.log(`Next: npm run deploy (npm run demo:own does it for you)`);
