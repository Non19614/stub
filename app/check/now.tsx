"use client";

// Two claims that this browser checks itself: the code of our live contracts, read from
// Stellar testnet, and what our robot wrote down on GitHub.

import { useEffect, useState } from "react";
import deployment from "../../deployment.json";
import type { Deployment } from "../../lib/deploy";
import { BUILT } from "../../lib/built";
import { codeAt } from "../../lib/own";
import type { Run } from "../../scripts/record";

const d = deployment as Deployment;
const CONTRACTS = [
  ["Stub", BUILT.sale, d.stub],
  ["The 70% pool", BUILT.discount, d.stuckPool],
  ["The 60% pool", BUILT.discount, d.pool60],
  ["The fund behind both", BUILT.stated, d.stuckFund],
  ["The 96% pool", BUILT.pool, d.pool],
  ["The fund behind that", BUILT.quarterly, d.poolFund],
  ["The quarterly fund", BUILT.quarterly, d.quarterlyFund],
  ["The fund for bidders", BUILT.fund, d.fund],
].filter((c): c is [string, string, string] => Boolean(c[2]));
const ROBOT = "https://raw.githubusercontent.com/Non19614/stub/proof/visits.json";

type State<T> = T | "looking" | "failed";

export function Now() {
  const [code, setCode] = useState<State<string[]>>("looking");
  const [runs, setRuns] = useState<State<{ all: number; bad: number; last: string }>>("looking");
  useEffect(() => {
    codeAt(...CONTRACTS.map((c) => c[2])).then(setCode, () => setCode("failed"));
    fetch(ROBOT)
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const list = (await r.json()) as Run[];
        const bad = list.filter((x) => x.robot || [...x.visits, ...x.checks].some((v) => !v.ok)).length;
        setRuns({ all: list.length, bad, last: list.at(-1)?.at ?? "" });
      })
      .catch(() => setRuns("failed"));
  }, []);
  const same = Array.isArray(code) ? CONTRACTS.filter((c, i) => code[i] === c[1]).length : 0;

  return (
    <div className="locked">
      <article className="result">
        <h2>The live contracts are the code on GitHub</h2>
        <p className="figure" role="status">
          <span className="num">{Array.isArray(code) ? `${same} of ${CONTRACTS.length}` : "…"}</span>
          {code === "looking" ? "Reading their code from Stellar" : code === "failed" ? "The testnet did not answer. Reload to try again" : "match, read from Stellar just now"}
        </p>
        {Array.isArray(code) && (
          <dl>
            {CONTRACTS.map(([name, want, id], i) => (
              <div key={name}>
                <dt>
                  <a href={`https://stellar.expert/explorer/testnet/contract/${id}`}>{name}</a>
                </dt>
                <dd>{code[i] === want ? "Same" : "Different"}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="small">
          Compared with the code that GitHub built from our source. Again, on your computer: <code>npm run check:live</code>
        </p>
      </article>
      <article>
        <h2>A robot uses this site, and writes down every fault</h2>
        <p className="figure" role="status">
          <span className="num">{typeof runs === "object" ? runs.all : "…"}</span>
          {runs === "looking"
            ? "Reading its record from GitHub"
            : runs === "failed"
              ? "GitHub did not answer. The link below has it"
              : `visits, ${runs.bad === 0 ? "none" : runs.bad} with a fault. The last was ${runs.last.slice(0, 16).replace("T", " ")} UTC`}
        </p>
        <p>It opens the site as a new visitor, sells, buys, bids, lends and opens a fund of its own. Then it asks the contract, not the page, what happened.</p>
        <p className="small">The robot is ours. These are not customers.</p>
        <p className="links">
          <a href="https://github.com/Non19614/stub/tree/proof">Its whole record</a>
        </p>
      </article>
    </div>
  );
}
