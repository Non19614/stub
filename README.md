# Stub

**Stuck in a fund? Get cash today, and keep a share of what it pays later.**

[Try it live](https://stub-puce.vercel.app) · no wallet, no sign-up, cash in about 15 seconds · Stellar testnet, no real money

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

## The problem

In the second quarter of 2026, investors asked private-credit funds for about **$15.6 billion** back. They got **$5.9 billion** ([Robert A. Stanger's figures](https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/)).

If you are stuck, somebody may offer cash at a discount. Then everything the fund pays later is theirs. Holders of one US property fund, KBS Legacy, were offered [$6.19 a share](https://www.sec.gov/Archives/edgar/data/0001469822/000146982217000055/kbslegacy8kexhibit991.htm). It went on to pay [$8.47](https://stub-puce.vercel.app/ten-funds).

**Today you can wait, or sell and lose the rest. You cannot take cash now and keep part of what comes later.**

The hackathon's Ideas tab asks for "a clean way to exit" a tokenized fund. Such funds are [coming to Stellar now](docs/details.md#funds-like-these-on-stellar). Two tokens there are already locked until 2029, with 1,270 addresses between them ([my count](https://stub-puce.vercel.app/stuck)).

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

## Is 70% a fair price?

**For lenders, about break-even.** I tested it on 23 real funds that closed, with what each said a share was worth and what it then paid. Lenders make 6.7% in all, or 1.7% without one unusual fund. That is before interest, and some payments took years.

| Lenders, before interest | Pool pays 70% | Pool pays 60% |
|---|---|---|
| First test, ten funds. **It failed** | **lose 6.9%**, on 3 of 10 | make 2.8% |
| Second test, 13 other funds | make 17.1%, lose on 2 of 13 | make 29.4% |
| All 23 | make 6.7%, lose on 5 of 23 | make 17.8% |
| All but BRIX, which paid twice what it had said | make 1.7%, lose on 5 of 22 | make 12.2% |

I worked out 60% after seeing the results, so it is not a test I passed. 70% is kinder to sellers. 60% pays lenders better. [Both pools are live](https://stub-puce.vercel.app/lend), for the same fund. Whoever opens a pool chooses its price, and sees [beside the slider](https://stub-puce.vercel.app/issuers) what that price would have done. [Every fund, with its filings](https://stub-puce.vercel.app/ten-funds), and the two rules: [first](docs/measure/ten-funds.md), [second](docs/measure/guarantee.md). I wrote each before looking up its funds, but GitHub cannot prove that: each was published with its result.

## Where to look, for each judging question

| Question | Look here |
|---|---|
| **Working product** | [Sell in one press](https://stub-puce.vercel.app/now), [be the lender](https://stub-puce.vercel.app/lend), [trade with another person](https://stub-puce.vercel.app/market). [A robot](https://github.com/Non19614/stub/tree/proof) uses the live site as a new visitor and records every fault |
| **Innovation** | You are paid at once, and again when the fund pays, with [a contract making the split](contracts/sale/src/lib.rs) instead of a promise. Keeping a right to a later payment is an old idea in company takeovers. Here it works for a locked fund token, in the same transaction as the cash |
| **Market fit** | [Any issuer can open a pool](https://stub-puce.vercel.app/issuers). [23 real funds](https://stub-puce.vercel.app/ten-funds). [Why a buyer would bid](docs/details.md#why-would-a-buyer-bid), and [how Stub could earn](docs/details.md#how-stub-could-earn-and-what-a-first-real-sale-needs) |
| **Code quality** | 176 contract tests, the pools' against [Blend's own compiled code](contracts/pool/src/test.rs). [229 bugs planted on purpose](scripts/breaks.ts): 226 caught, and the other three change nothing that matters |

## How to run

You need Node 20.20 or newer and git. No Rust, no wallet, no key of yours:

```
git clone https://github.com/Non19614/stub.git && cd stub && npm ci
npm run demo
```

In about 40 seconds it runs the whole story on testnet: two people sell, a thief is refused, one fund pays 60% and the other 100%. It prints a link to every transaction and ends with `PASS: 9 checks passed`. Then the site starts on http://localhost:3000.

It uses my live contracts, and my server signs what only a fund's issuer can. `npm run demo:own` needs neither: it deploys your own copy, in about five minutes.

These need no key either (run `git checkout deployment.json` first if you made your own copy):

```
npm run check:live       # the live contracts are this source
npm run test:unit        # 103 tests of the app
npm run a11y             # every live page: accessibility, console errors (needs Chrome)
npm run visit            # the robot, about 10 minutes (needs Chrome)
```

The contracts need Rust and [Stellar CLI](https://github.com/stellar/stellar-cli) 30.1.0:

```
npm run contracts:test   # 176 tests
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

## What it does not do

- It is not audited, and it is on testnet only.
- No fund, issuer or outside buyer works with me. The demo's funds are mine or a visitor's, and I put in the first lenders' cash.
- The lenders trust what a fund says about itself. If it pays less of that than the pool did, they lose.
- I keep the list of funds that Stub accepts.

More: [every weakness I know](LIMITS.md), [who you have to trust](SECURITY.md), [every flow and page in detail](docs/details.md), [for apps](docs/for-apps.md), [for issuers](docs/for-issuers.md), [outside code](PROVENANCE.md). The design starts from [Saro](https://www.framer.com/marketplace/templates/saro/), a free template by Viyako Design, [measured and rebuilt in our own code](docs/design/system.md).

MIT licence.
