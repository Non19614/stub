# Stub

**Stuck in a fund? Get cash today, and keep a share of what it pays later.**

[Try it live](https://stub-puce.vercel.app) · no wallet, no sign-up, about a minute · Stellar testnet, no real money

## The problem

In the second quarter of 2026, investors asked private-credit funds for about **$15.6 billion** back. They got **$5.9 billion** ([Robert A. Stanger's figures](https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/)).

If you are stuck, somebody may offer you cash at a discount. But then everything the fund pays later is theirs. Holders of one US property fund, KBS Legacy, were offered [$6.19 a share](https://www.sec.gov/Archives/edgar/data/0001469822/000146982217000055/kbslegacy8kexhibit991.htm) in 2017. The fund went on to pay **$8.47** ([1](https://www.sec.gov/Archives/edgar/data/0001469822/000146982218000002/kbslegacy8kexhibit991.htm), [2](https://www.sec.gov/Archives/edgar/data/0001469822/000146982218000020/kbslegacy8k.htm), [3](https://www.sec.gov/Archives/edgar/data/0001469822/000119312518354720/d676414d8k.htm)).

**Today you can wait, or sell and lose the rest. You cannot take cash now and keep part of what comes later.**

Those funds are not on Stellar yet. The same problem is already here, on a smaller scale: see [what I measured](#what-i-measured-on-stellar-mainnet).

## Who it is for

- **People who hold a fund or bond token they cannot cash in yet**, and need money now.
- **Buyers who can wait**, and want to be paid first for doing so.
- **Issuers**, who can let holders leave early without selling what the fund owns.

## What Stub does

You sell the ticket and keep the stub.

1. You lock your fund shares and buyers bid.
2. You accept the best bid and get the cash in that same transaction.
3. When the fund pays, the buyer gets back what they paid, plus interest at a rate you set.
4. Anything above that is split. Your part is your **stub**.

A real sale on testnet, [number 84](https://stub-puce.vercel.app/sale/84), made by [our robot](https://github.com/Non19614/stub/tree/proof):

| | Seller | Buyer |
|---|---|---|
| Accepts a bid of 80 for 100 shares | [+80](https://stellar.expert/explorer/testnet/tx/347d08729762893e349fce4289788934ea50e7620e3e54e9ade2e71fd129eb81) | −80 |
| The fund pays 100 | [+9.99](https://stellar.expert/explorer/testnet/tx/955b15b606eba843c85a8e6b6001cb3b87273f7aaa6051290cb64f5be4cf4923), the stub | +90.00 |
| Ends with | **89.99, and 80 of it on day one** | 90.00 for 80 |

The buyer, the bid and the fund in the demo are ours. If the fund pays less than the buyer is owed, the stub is worth nothing and the buyer takes the loss.

## Try it

| Page | What to press |
|---|---|
| [Sell](https://stub-puce.vercel.app) | Sell, accept, let the fund pay, collect your stub. Or start with your fingerprint |
| [Buy](https://stub-puce.vercel.app/buy) | Pay with test cash, with USDC that crosses from Arc, or with your own MetaMask |
| [Try to break it](https://stub-puce.vercel.app/break) | Send real attacks at your own sale and watch the contract refuse them |
| [Real case](https://stub-puce.vercel.app/real-case) | Move a bid and compare three endings of KBS Legacy, from its own filings |
| [Who is stuck on Stellar](https://stub-puce.vercel.app/stuck) | Fund and bond tokens on mainnet: who holds them, until when, and whether anyone is buying |

Each step on the site links to its transaction.

## What I measured on Stellar mainnet

I counted 29 fund and bond tokens at one ledger, [66171263](https://stub-puce.vercel.app/stuck). 11 take orders on a published schedule, so nobody is stuck there. 16 give no date for paying holders back. Two are locked for years, with 1,270 addresses between them:

| Token | Addresses that hold it | Term ends | Money waiting to buy it on Stellar |
|---|---|---|---|
| SPX | 101 | January 2029 | none |
| BB1 | 1,169 | July 2029 | about $464 in all |

SPX's issuer may extend its term to 2031, and BB1's may repay early. An address is not a person, and I do not know how many of them want to sell. `npm run stuck -- --ledger 66171263` counts them again from Stellar's public archive (it downloads about 5 GB). The [rule](docs/measure/stuck-on-stellar.md) was written before the first full count.

## How it works

```mermaid
flowchart LR
  S[Seller] -->|locks shares| H[Holding contract<br/>one for each sale]
  B[Buyers] -->|bid| C[Stub contract]
  C -->|cash, on accept| S
  H -->|cashes out| F[Fund]
  F -->|pays| C
  C -->|1. owed first| B
  C -->|2. share of the rest| S
```

- **Fund shares behave like real ones.** They are regulated Stellar assets: the issuer approves every holder and can freeze or take back shares. Each sale has its own holding contract, so trouble in one sale cannot touch another.
- **Nobody can be blocked by somebody else.** Accept pays the seller directly. All other money is set aside and each person collects their own.
- **The buyer cannot sit on your stub.** After a set date you may cash out too, if the buyer is then paid in full.
- **Both sides can be passed on,** to a wallet that the issuer approves.

| Part of Stellar | What it does here | Code |
|---|---|---|
| Soroban contracts | The auction, the wait and the split | [`contracts/sale`](contracts/sale/src/lib.rs) |
| Regulated assets | Approval, freeze and clawback on the shares | [`contracts/holder`](contracts/holder/src/lib.rs) |
| Smart accounts with passkeys | A wallet opened by fingerprint or face, with no fees to pay | [`lib/passkey-wallet.ts`](lib/passkey-wallet.ts) |
| Circle's CCTP | A buyer on another chain pays with their USDC | [`lib/cctp.ts`](lib/cctp.ts) |
| History archive | The mainnet count | [`scripts/stuck.ts`](scripts/stuck.ts) |

## Contracts on testnet

| Contract | Address |
|---|---|
| Stub | [`CB777YQ2…BORASD`](https://stellar.expert/explorer/testnet/contract/CB777YQ2DGYLXSJ577PN43AA6X2QGOWXWHULQYXCXJDHHZ23F2BORASD) |
| Test fund | [`CDBBVYQY…CCSEX`](https://stellar.expert/explorer/testnet/contract/CDBBVYQYRPI7Z56PIHTYP22URTTS6AKQEBQCM5JF4NJEWOJOL3PCCSEX) |
| Test fund that pays in USDC | [`CBW7OSKT…IBVSWN`](https://stellar.expert/explorer/testnet/contract/CBW7OSKTQ2U5PYEYXR27NAJX723T63C4YJUN7ZO7TGTCMHHR4WIBVSWN) |

`npm run check:live` reads their code from testnet and compares it with what CI built from this repository.

## How to run

You need Node 20.20 or newer and git. One command gives you your own working copy on testnet:

```
git clone https://github.com/Non19614/stub.git && cd stub && npm ci
npm run demo
```

Then open http://localhost:3000. The first start takes two to three minutes: it makes a throwaway test issuer, copies the live contracts' code from testnet, deploys it for you and builds the site. No Rust, no wallet, no key of yours. USDC from Arc is left out of your copy, because it needs test USDC from a faucet. It works on the [live site](https://stub-puce.vercel.app/buy).

| Environment variable | Needed? | What it is |
|---|---|---|
| `ISSUER_SECRET` | `npm run demo` makes it, in `.env` | The key of the throwaway test issuer. Testnet only |
| `NEW_VISITORS_PER_ADDRESS` | No, 20 if left out | New test wallets a day for one network address |

Checks that need no key and use the live contracts (run `git checkout deployment.json` first if you ran the demo):

```
npm run test:unit        # 61 tests of the app
npm run check:live       # the live contracts are this source
npm run visit            # a robot sells and buys on the live site (needs Chrome)
```

The contracts need Rust and [Stellar CLI](https://github.com/stellar/stellar-cli) 30.1.0:

```
npm run contracts:test   # 121 tests; the random ones take a minute or two
npm run breaks           # breaks the contracts on purpose, needs cargo-nextest
```

## How it was tested

- **121 contract tests**, including random sequences of every action.
- **112 bugs planted on purpose**, such as deleting "the seller must sign". The tests notice 111. The last one changes nothing.
- **A robot visits the live site four times a day** and [writes down every result](https://github.com/Non19614/stub/tree/proof), failures included.

## What it does not do

- It is not audited, and it is on testnet only.
- No fund or issuer works with us. A real issuer would have to approve Stub before it could hold restricted shares.
- Nobody knows yet what real buyers would bid. They may bid less because you keep a share.
- A seller can bid on their own sale from a second wallet to push the price up.

The full list is in [LIMITS.md](LIMITS.md). Who you have to trust is in [SECURITY.md](SECURITY.md). Outside code is in [PROVENANCE.md](PROVENANCE.md).

MIT licence.
