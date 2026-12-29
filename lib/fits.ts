// Can Stub sell this token, and does this fund have what Stub calls? For the page for
// issuers. It only reads: a token from Stellar mainnet, a contract from testnet.

import { contract } from "@stellar/stellar-sdk";
import { StrKey, server } from "./stellar";

const HORIZON = "https://horizon.stellar.org";

export interface Token {
  code: string;
  issuer: string;
}
/** "BB1:GD5J…" or "BB1-GD5J…", as wallets and explorers write it. Null if it is neither. */
export function readToken(text: string): Token | null {
  const m = /^([a-z0-9]{1,12})[:-](G[A-Z2-7]{55})(-[12])?$/i.exec(text.trim());
  if (!m || !StrKey.isValidEd25519PublicKey(m[2]!)) return null;
  return { code: m[1]!, issuer: m[2]! };
}

export interface TokenFacts {
  /** The issuer must approve every holder. */
  approves: boolean;
  /** The issuer can freeze a holder. */
  freezes: boolean;
  /** The issuer can take tokens back. */
  takesBack: boolean;
  /** Accounts that may hold it, also those with none left, and contracts that hold it. */
  accounts: number;
  contracts: number;
}
interface Listed {
  accounts: { authorized: number };
  num_contracts: number;
  flags: { auth_required: boolean; auth_revocable: boolean; auth_clawback_enabled: boolean };
}
export const factsOf = (a: Listed): TokenFacts => ({
  approves: a.flags.auth_required,
  freezes: a.flags.auth_revocable,
  takesBack: a.flags.auth_clawback_enabled,
  accounts: a.accounts.authorized,
  contracts: a.num_contracts,
});

/** What mainnet says about a token now. Null if nobody has ever held one. */
export async function lookUp(t: Token): Promise<TokenFacts | null> {
  const r = await fetch(`${HORIZON}/assets?asset_code=${t.code}&asset_issuer=${t.issuer}&limit=1`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (!r.ok) throw new Error("Stellar did not answer.");
  const { _embedded } = (await r.json()) as { _embedded: { records: Listed[] } };
  const [found] = _embedded.records;
  return found ? factsOf(found) : null;
}

export interface Line {
  /** `ok`: works as it is. `do`: the issuer has something to do. `know`: a risk to know about. */
  kind: "ok" | "do" | "know";
  text: string;
}
/** What those facts mean for a sale through Stub. */
export function meaning(f: TokenFacts): Line[] {
  return [
    f.approves
      ? { kind: "do", text: "You approve every holder. So approve each sale's holding contract, whose address is known before the sale is listed." }
      : { kind: "ok", text: "Anyone may hold it. A holder can list it without asking you, once your fund is approved." },
    f.freezes
      ? { kind: "know", text: "You can freeze a sale's tokens. Nobody can cash out until you end it. Other sales go on." }
      : { kind: "ok", text: "Nobody can freeze the tokens in a sale." },
    f.takesBack
      ? { kind: "know", text: "You can take tokens back. Before a sale, bidders get their money back. After it, the buyer bears the loss." }
      : { kind: "ok", text: "Nobody can take the tokens in a sale back." },
  ];
}

/** The two functions Stub calls, with the types it calls them with. */
const NEEDS = [
  { name: "is_open", takes: ["u32"], gives: "bool" },
  { name: "redeem", takes: ["address", "i128", "u32"], gives: "i128" },
] as const;

export interface Func {
  name: string;
  inputs: { type: unknown }[];
  outputs: unknown[];
}
/** `Result<i128, E>` gives an i128 when it works, and that is all Stub sees. */
const given = (t: unknown): unknown =>
  typeof t === "object" && t !== null && "result" in t ? (t as { result: { ok_type: unknown } }).result.ok_type : t;

export function fitsFund(funcs: Func[]): Line[] {
  return NEEDS.map(({ name, takes, gives }): Line => {
    const wants = `${name}(${takes.join(", ")}) -> ${gives}`;
    const f = funcs.find((x) => x.name === name);
    if (!f) return { kind: "do", text: `Missing: ${wants}` };
    const same = f.inputs.length === takes.length && takes.every((t, i) => f.inputs[i]!.type === t) && given(f.outputs[0]) === gives;
    return same ? { kind: "ok", text: `Found: ${wants}` } : { kind: "do", text: `${name} is there with other types. Stub needs ${wants}` };
  });
}

/** Reads a testnet contract's own description of its functions. */
export async function checkFund(id: string): Promise<Line[]> {
  const wasm = await server.getContractWasmByContractId(id);
  // As JSON the types have short names, such as "u32".
  return fitsFund(JSON.parse(JSON.stringify(contract.Spec.fromWasm(wasm).funcs())) as Func[]);
}
export const isContract = (text: string): boolean => StrKey.isValidContract(text.trim());
