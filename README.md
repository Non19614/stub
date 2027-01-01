# Stub

**Stuck in a fund? Get cash today, and keep a share of what it pays later.**

Stub is for people who hold a tokenized fund on Stellar that won't let them out for months or years. Check what this page claims in 10 seconds, with no network and no key: `npm ci && npm run judge`

[Try it live](https://stub-puce.vercel.app) · no wallet, no sign-up, cash in about 15 seconds · Stellar testnet, no real money

[![The demo on testnet, run by GitHub about every six hours](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FNon19614%2Fstub%2Fproof%2Fdemo-badge.json)](https://github.com/Non19614/stub/blob/proof/DEMO.md)

[![Watch the video: Stub in 90 seconds](docs/video.svg)](https://youtu.be/wros5KFyDcU)

Two people hold the same 10 shares of a fund that lets nobody out. The fund says they are worth 10.00. One waits. One presses a button on Stub:

| In the end the fund pays | The one who waited | The one who used Stub | The lenders who bought |
|---|---|---|---|
| 60% | 6.00 | **7.00**, all of it on day one | lose 1.00 |
| 80% | 8.00 | **7.50**: 7.00 on day one, 0.50 later | make 0.50 |
| 100% | 10.00 | **8.50**: 7.00 on day one, 1.50 later | make 1.50 |

If the fund pays everything, waiting was better. You pay for having cash now, and for somebody else carrying the risk. Amounts are before interest.

- **[Sell in one press](https://stub-puce.vercel.app/now)**, then choose which of the three endings happens.
- **[Run a fund? Open a pool for it](https://stub-puce.vercel.app/issuers)** in about 30 seconds, and send your holders the link.
- **[Check every claim](https://stub-puce.vercel.app/check)**: each one with its transaction, page or command.
- **[Sell from your own app](kit)**: one file, four calls, and an example app.
- **[My own audit](AUDIT.md)**: 15 faults found and fixed, each with its test. Nobody outside has audited it.

## The problem

Some funds pay out every business day. Their holders don't need Stub. Stub is for funds that won't let you out for months or years, or let only a few out at a time.

In the second quarter of 2026, investors asked private-credit funds for about **$15.6 billion** back. They got **$5.9 billion** ([Robert A. Stanger's figures](https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/)).

If you are stuck, somebody may offer cash at a discount. Then everything the fund pays later is theirs. Holders of one US property fund, KBS Legacy, were offered [$6.19 a share](https://www.sec.gov/Archives/edgar/data/0001469822/000146982217000055/kbslegacy8kexhibit991.htm). It went on to pay [$8.47](https://stub-puce.vercel.app/ten-funds).

**Today you can wait, or sell and lose the rest. You cannot take cash now and keep part of what comes later.**

The hackathon asks for "a clean way to exit" a tokenized fund. Two tokens on Stellar are already locked until 2029, with 1,270 addresses between them ([my count](https://stub-puce.vercel.app/stuck)).

**Who would use it first?** Holders of funds like VALTS, a private credit fund that [launched in October 2026](https://www.victoryparkcapital.com/article/victory-park-capital-and-tradable-launch-valts-tokenizing-access-to-asset-backed-credit/) with Stellar as its first network. The fund it invests in [offered to buy back up to 5% of its shares](https://www.sec.gov/Archives/edgar/data/2066579/000121390026125327/ea0313754-01_n23c3a.htm) in the last quarter of 2026. If more people ask, each may get only a part. They don't work with me.

VALTS plans to let people out every quarter, so many holders may be happy to wait. Stub is for the ones who can't, or whose request is only partly filled. They could ask for more than 70% on the [Market](https://stub-puce.vercel.app/market). VALTS would have to approve Stub's contracts first, because its tokens can only move to approved holders. I haven't found the token on Stellar yet.

**A token that is on Stellar today** could come before that: BB1, a bond held by 1,169 addresses, due in 2029. [One page on a first pilot](docs/pilot.md): what is missing, what I would ask its issuer, and what a first real sale needs. They don't work with me either, and I haven't asked yet.

## Stub next to exit pools and loans

| | You get | You pay back | If the fund later pays more | If it pays less than it said |
|---|---|---|---|---|
| **An exit pool**, which [buys at the fund's own price](https://github.com/0xdopewilly/curb) | That price less a fee, at once | Nothing | The pool has it | The pool loses |
| **A loan** on the shares, [covered by a buyer's locked cash](https://github.com/Ridwannurudeen/perihelion) | Part of their value, at once | The loan, with interest. Then your shares come back | You have it, if you paid back | The buyer who locked the cash waits or loses |
| **Stub** | 70% of what the fund says, at once | **Nothing** | **You have half of what is left** after the lenders are repaid | Your stub shrinks first, then the lenders lose |

**Only Stub of these three gives you cash that you never pay back, and a share of what comes later.** It is not always the best one. If the fund pays on time at its own price, an exit pool gives you more today. If you only need cash for some days and can pay it back, a loan may cost less.

## How it works

In one transaction your shares are locked in a contract of their own, a pool of lenders takes its cash out of [Blend](https://www.blend.capital), buys them for 70% of what the fund says they are worth, and you are paid. When the fund pays, the lenders are repaid first, with interest. The rest is split, and your half is the **stub**. If the fund pays less, the stub shrinks first, and only then do the lenders lose.

```mermaid
flowchart LR
  S[Seller] -->|locks shares| H[Holding contract<br/>one for each sale]
  L[Lenders] -->|cash| P[Pool]
  P <-->|waits and earns| BL[Blend]
  P -->|buys, in one call| C[Stub contract]
  C -->|cash at once| S
  H -->|cashes out| F[Fund]
  F -->|pays| C
  C -->|1. owed first| P
  C -->|2. share of the rest| S
```

- **The shares behave like real ones.** The issuer approves every holder, and can freeze shares or take them back.
- **The pool has no admin.** It goes by what the fund last said, and refuses if that is older than 100 days.
- **Not in a hurry?** [Let buyers compete](https://stub-puce.vercel.app/market) on your own terms. They can pay with USDC from another chain, through Circle's bridge.

| Part of Stellar | What it does here |
|---|---|
| Soroban contracts | [The sale and the split](contracts/sale/src/lib.rs), and [the pool](contracts/discount/src/lib.rs) |
| Blend v2 | Where the pool's cash waits, earns, and comes from the moment somebody sells |
| Regulated assets | [Approval, freeze and clawback](contracts/holder/src/lib.rs) |
| Passkey accounts | [A wallet opened by fingerprint](lib/passkey-wallet.ts), with no fees to pay |

## Why would anyone lend?

Their cash earns in Blend while it waits, then buys shares for less than the fund says they are worth.

**At 70% they about break even, at 60% they do better.** I tested it on 23 real funds that closed, with what each said a share was worth and what it then paid. Lenders make 6.7% in all, or 1.7% without one unusual fund. That is before interest, and some payments took years.

| Lenders, before interest | Pool pays 70% | Pool pays 60% |
|---|---|---|
| First test, ten funds. **It failed** | **lose 6.9%**, on 3 of 10 | make 2.8% |
| Second test, 13 other funds | make 17.1%, lose on 2 of 13 | make 29.4% |
| All 23 | make 6.7%, lose on 5 of 23 | make 17.8% |
| All but BRIX, which paid twice what it had said | make 1.7%, lose on 5 of 22 | make 12.2% |

I worked out 60% after seeing the results, so it is not a test I passed. 70% is kinder to sellers. 60% pays lenders better. [Both pools are live](https://stub-puce.vercel.app/lend), for the same fund. Whoever opens a pool chooses its price, and sees [beside the slider](https://stub-puce.vercel.app/issuers) what that price would have done. [Every fund, with its filings](https://stub-puce.vercel.app/ten-funds), and the rules: [first](docs/measure/ten-funds.md), [second](docs/measure/guarantee.md). I wrote each rule before looking up its funds. GitHub cannot prove that, because I published each with its result.

## Where to look, for each judging question

| Question | Look here |
|---|---|
| **Working product** | [Sell in one press](https://stub-puce.vercel.app/now), [be the lender](https://stub-puce.vercel.app/lend), [trade with another person](https://stub-puce.vercel.app/market). [A robot](https://github.com/Non19614/stub/tree/proof) uses the live site as a new visitor, and GitHub [runs the demo](https://github.com/Non19614/stub/blob/proof/DEMO.md) about every six hours. Both record every fault |
| **Innovation** | You are paid at once, and again when the fund pays, with [a contract making the split](contracts/sale/src/lib.rs) instead of a promise. The idea is old in company takeovers. Here it works for a locked fund token, in the same transaction as the cash |
| **Market fit** | [Any issuer can open a pool](https://stub-puce.vercel.app/issuers). [23 real funds](https://stub-puce.vercel.app/ten-funds). [Why a buyer would bid](docs/details.md#why-would-a-buyer-bid), and [how Stub could earn](docs/details.md#how-stub-could-earn-and-what-a-first-real-sale-needs) |
| **Code quality** | [Verified source](#contracts-on-testnet): the live code, GitHub's signed build and Stellar Registry agree. [A kit for your own app](kit), tested on testnet. [What I found and fixed](AUDIT.md). 179 contract tests, the pools' against [Blend's own compiled code](contracts/pool/src/test.rs). [The split holds](contracts/sale/src/test_split.rs) for 350 made-up sales: the lenders first, and nothing lost. [234 bugs planted on purpose](scripts/breaks.ts): 231 caught, and the other three change nothing that matters |

## How to run

You need Node 20.20 or newer and git. No Rust, no wallet, no key of yours:

```
git clone https://github.com/Non19614/stub.git && cd stub && npm ci
npm run judge            # checks 16 claims in 10 seconds, with no network
npm run judge -- --live  # the same, then 6 more on testnet
```

It prints PASS or FAIL for each claim on this page: the contracts' code, [a whole run with its signed transactions](evidence/story.json), the tables, the robot's record and the tests. Without a network it shows that the kept run is whole. `--live` shows that the ledger has it.

Then run the whole story yourself:

```
npm run demo
```

In about 40 seconds it runs the whole story on testnet: two people sell, a thief is refused, one fund pays 60% and the other 100%. It prints links to the transactions and ends with `PASS: 9 checks passed`. Then the site starts on http://localhost:3000.

It uses my live contracts and test issuer. If my site does not answer, it says so and goes on with an issuer on your computer and contracts of its own, in about five minutes. `npm run demo:own` does that from the start.

These need no key either (run `git checkout deployment.json` first if you made your own copy):

```
npm run check:live       # the live contracts are this source, and Stellar Registry agrees
npm run test:unit        # 115 tests of the app
npm run a11y             # every live page: accessibility, console errors (needs Chrome)
npm run test:kit         # the kit's calls, on testnet
npm run example          # an example app that sells through Stub, on http://localhost:4000
npm run visit            # the robot, about 10 minutes (needs Chrome)
```

The contracts need Rust and [Stellar CLI](https://github.com/stellar/stellar-cli) 30.1.0:

```
npm run contracts:test   # 179 tests
npm run breaks           # breaks the contracts on purpose, needs cargo-nextest
```

## Contracts on testnet

| Contract | Address |
|---|---|
| Stub | [`CB777YQ2…BORASD`](https://stellar.expert/explorer/testnet/contract/CB777YQ2DGYLXSJ577PN43AA6X2QGOWXWHULQYXCXJDHHZ23F2BORASD) |
| The pool that pays 70% | [`CBBW4LUY…OHKBNM`](https://stellar.expert/explorer/testnet/contract/CBBW4LUY3FWCZZWIWVGHRMAWROOPTX4RYXL4Z27T2SGOD4RPRQOHKBNM) |
| The pool that pays 60% | [`CCRSFWXH…FNMFJBL`](https://stellar.expert/explorer/testnet/contract/CCRSFWXHOULF6QTMAWCAVSALEDAHIL2Q6PWC4EVRR72P3AFD3FNMFJBL) |
| The fund both buy from | [`CBDRTRIU…RUOKZC`](https://stellar.expert/explorer/testnet/contract/CBDRTRIUUVWQSFPEOBUUB2WLGRZ3MNCYG3SY6JCDTBFAA735ONRUOKZC) |

[All the others](docs/details.md#contracts-on-testnet), and [what is real and what is test](docs/details.md#what-is-real-and-what-is-test).

**Verified source.** Three records agree on every contract's code, and `npm run check:live` compares them:

1. **The live contract on testnet.** Its code hash, read from Stellar.
2. **The build.** CI builds the code from this repository, checks it against [`contracts/linux.sha256`](contracts/linux.sha256), and GitHub signs a record that this workflow built it. Check a file with `gh attestation verify sale.wasm --repo Non19614/stub`.
3. **[Stellar Registry](https://github.com/stellar-registry/cli).** Each contract's code is published there with the same hash, as `unverified/stub-sale` and so on, and the live contracts are named `unverified/stub`, `unverified/stub-pool-70`, `unverified/stub-pool-60` and `unverified/stub-pool-96`. `npm run registry -- look` lists them. `unverified/` is the registry's open channel, which takes any name. A name without it needs the registry's approval, and Stub doesn't have that.

## What it does not do

- Nobody outside has audited it, and it is on testnet only.
- No fund, issuer or outside buyer works with me. The demo's funds are mine or a visitor's, and I put in the first lenders' cash.
- The lenders trust what a fund says about itself. If it pays less of that than the pool did, they lose.
- I keep the list of funds that Stub accepts.

More: [every weakness I know](LIMITS.md), [who you have to trust](SECURITY.md), [every flow and page in detail](docs/details.md), [for apps](docs/for-apps.md), [for issuers](docs/for-issuers.md), [outside code](PROVENANCE.md). The design starts from [Saro](https://www.framer.com/marketplace/templates/saro/), a free template by Viyako Design, [measured and rebuilt in our own code](docs/design/system.md).

MIT licence.
