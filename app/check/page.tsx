import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Now } from "./now";

export const metadata: Metadata = {
  title: "Check every claim Stub makes",
  description: "Each claim, and the transaction, page or command that proves it.",
};
const REPO = "https://github.com/Non19614/stub";
const TX = "https://stellar.expert/explorer/testnet/tx";

interface Claim {
  says: string;
  more?: string;
  proof: ReactNode;
}
const GROUPS: { name: string; claims: Claim[] }[] = [
  {
    name: "It works",
    claims: [
      {
        says: "One press pays a seller 7.00 USDC, in one transaction",
        more: "Shares locked, cash out of Blend, shares bought, seller paid.",
        proof: (
          <>
            <a href={`${TX}/c8a4c96588e488918a5bcca6b32afd08ccedf219725665872ea4e1461c85924e`}>The transaction</a>
            <Link href="/now">Do it yourself</Link>
          </>
        ),
      },
      {
        says: "When the fund pays 60%, the seller keeps 7.00 and the lenders lose 1.00",
        proof: (
          <>
            <Link href="/sale/213">Sale 213</Link>
            <a href={`${TX}/0aa3c3da586eee7bc97be1cf7ece1c6f803c42b3d070014087f68ad706bd8460`}>6.00 back to the pool</a>
          </>
        ),
      },
      {
        says: "When it pays 100%, the stub pays about 1.50 more",
        proof: <Link href="/sale/218">Sale 218</Link>,
      },
      {
        says: "Anyone can open a pool for a fund of their own, in about 30 seconds",
        more: "Only their wallet can say what the fund pays.",
        proof: (
          <>
            <Link href="/issuers">Open one</Link>
            <Link href="/sale/254">A sale in one, by our robot</Link>
          </>
        ),
      },
      {
        says: "A buyer can pay with USDC from another chain",
        proof: <Link href="/buy">Pay from Arc, through Circle&apos;s bridge</Link>,
      },
    ],
  },
  {
    name: "It is safe to try",
    claims: [
      {
        says: "The contract refuses theft, early cash-outs and fake funds",
        proof: <Link href="/break">Send four real attacks</Link>,
      },
      {
        says: "176 contract tests pass, the pools' against Blend's own compiled code",
        proof: <code>npm run contracts:test</code>,
      },
      {
        says: "Of 229 bugs planted on purpose, the tests catch 226",
        more: "The other three change nothing that matters.",
        proof: <code>npm run breaks</code>,
      },
      {
        says: "One command checks 16 of these claims with no network, and 22 with it",
        more: "It reads a whole run, kept with its signed transactions, and takes 10 seconds.",
        proof: <code>npm run judge</code>,
      },
      {
        says: "One command runs the whole story on testnet, with 9 checks",
        more: "About 40 seconds. For contracts of your own, npm run demo:own takes about five minutes.",
        proof: <code>npm run demo</code>,
      },
      {
        says: "We audited it ourselves: 15 faults found and fixed, each with a test",
        more: "Nobody outside has audited it.",
        proof: <a href={`${REPO}/blob/main/AUDIT.md`}>The list</a>,
      },
      {
        says: "Your own app can sell through Stub, with one file",
        more: "Four calls: price, sell, collect and lend.",
        proof: <a href={`${REPO}/tree/main/kit`}>The kit and an example app</a>,
      },
    ],
  },
  {
    name: "The problem is real",
    claims: [
      {
        says: "Investors asked for $15.6 billion and got $5.9 billion",
        more: "Private-credit funds, second quarter of 2026.",
        proof: <a href="https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/">The report</a>,
      },
      {
        says: "Two fund tokens on Stellar are locked until 2029, with 1,270 addresses between them",
        proof: (
          <>
            <Link href="/stuck">The count</Link>
            <a href={`${REPO}/blob/main/docs/measure/stuck-on-stellar.md`}>Its rule</a>
          </>
        ),
      },
      {
        says: "On ten real funds, our 70% would have cost the lenders 6.9%",
        more: "This one speaks against us.",
        proof: (
          <>
            <Link href="/ten-funds">Fund by fund, with filings</Link>
            <a href={`${REPO}/blob/main/docs/measure/ten-funds.md`}>Its rule</a>
          </>
        ),
      },
      {
        says: "On 23 real funds, our 70% would have been about break-even for the lenders",
        more: "They make 6.7% in all, or 1.7% without one unusual fund. That is before interest, and before the wait.",
        proof: (
          <>
            <Link href="/ten-funds">Both tests</Link>
            <a href={`${REPO}/blob/main/docs/measure/guarantee.md`}>The second rule</a>
          </>
        ),
      },
    ],
  },
  {
    name: "What we do not claim",
    claims: [
      {
        says: "No fund, issuer or outside buyer works with us, and nobody has audited this",
        proof: <a href={`${REPO}/blob/main/LIMITS.md`}>Every weakness we know</a>,
      },
    ],
  },
];

export default function Page() {
  return (
    <>
      <h1>Check every claim.</h1>
      <p className="lead">What we say, and the transaction, page or command that proves it. Two are checked for you now.</p>
      <Now />
      {GROUPS.map((g) => (
        <section key={g.name}>
          <h2>{g.name}</h2>
          <ul className="claims">
            {g.claims.map((c) => (
              <li key={c.says}>
                <p>
                  <b>{c.says}</b>
                  {c.more && (
                    <>
                      <br />
                      <span>{c.more}</span>
                    </>
                  )}
                </p>
                <div>{c.proof}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
