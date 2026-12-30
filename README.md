# Stub

**Stuck in a fund? Get cash today, and keep a share of what it pays later.**

[Try it live](https://stub-puce.vercel.app) · no wallet, no sign-up, cash in about 15 seconds · Stellar testnet, no real money

[![Watch the video: Stub in 75 seconds](docs/video.svg)](https://youtu.be/QJutsWpEq_Q)

The hackathon's Ideas tab asks for "a clean way to exit" a tokenized fund, using a protocol such as Blend. That is what Stub is, with one twist: you leave with cash and still keep a share of what comes later.

**[Sell in one press](https://stub-puce.vercel.app/now).** In a single transaction your shares are locked, a pool of lenders takes its cash out of [Blend](https://www.blend.capital), buys them for 70% of what the fund says they are worth, and you are paid. Then you choose what our test fund pays in the end, 100%, 80% or 60%, and see who gains and who loses. If you can wait, let buyers compete instead.

**[Run a fund? Open a pool for it.](https://stub-puce.vercel.app/issuers)** Name a test fund, choose what its pool pays, and about 30 seconds later you have a page to send to its holders. They sell there in one press. Only your wallet can say what a share is worth, and make the fund pay.

## The problem

In the second quarter of 2026, investors asked private-credit funds for about **$15.6 billion** back. They got **$5.9 billion** ([Robert A. Stanger's figures](https://investinglive.com/news/investors-demand-156-billion-from-private-credit-get-back-just-59-billion-20260703/)).

If you are stuck, somebody may offer you cash at a discount. But then everything the fund pays later is theirs. Holders of one US property fund, KBS Legacy, were offered [$6.19 a share](https://www.sec.gov/Archives/edgar/data/0001469822/000146982217000055/kbslegacy8kexhibit991.htm) in 2017. The fund went on to pay **$8.47** ([1](https://www.sec.gov/Archives/edgar/data/0001469822/000146982218000002/kbslegacy8kexhibit991.htm), [2](https://www.sec.gov/Archives/edgar/data/0001469822/000146982218000020/kbslegacy8k.htm), [3](https://www.sec.gov/Archives/edgar/data/0001469822/000119312518354720/d676414d8k.htm)).

**Today you can wait, or sell and lose the rest. You cannot take cash now and keep part of what comes later.**

**Funds like these are now coming to Stellar.** VALTS, a private credit fund, [launched in October 2026](https://www.victoryparkcapital.com/article/victory-park-capital-and-tradable-launch-valts-tokenizing-access-to-asset-backed-credit/) with Stellar as its first network, and its tokens have no public secondary market. The fund it invests in offers to buy shares back every quarter: [up to 5% of them](https://www.sec.gov/Archives/edgar/data/2066579/000121390026125327/ea0313754-01_n23c3a.htm) in the last quarter of 2026. If holders ask for more than the limit, each may get only part of their money, and has to ask again next quarter. I have not seen that happen here, I have not found the token on Stellar, and nobody there works with me.

I also counted who is locked in on Stellar today: see [what I measured](#what-i-measured-on-stellar-mainnet).

## Who it is for

- **People who hold a fund or bond token they cannot cash in yet**, and need money now.
- **Buyers who can wait**, and want to be paid first for doing so.
- **Lenders with idle cash.** It earns in Blend until somebody sells, then buys shares for less than the fund says they are worth.
- **Issuers**, who can let holders leave early without selling what the fund owns.

## Why would a buyer bid?

**Because buyers are already trying, and sellers keep saying no.** In 2026 two professional buyers, Saba and Cox, offered to buy shares of a Blue Owl fund at [about 33% below their stated value](https://www.morningstar.com/news/pr-newswire/20260313ny09802/blue-owl-capital-corporation-ii-board-unanimously-recommends-shareholders-reject-unsolicited-minority-offer-from-cox-and-saba). Less than 1% of the fund's shares were sold to them, two people told [Reuters](https://wkzo.com/2026/04/27/weinsteins-saba-capital-to-raise-new-fund-sources-say/). The same report says Saba planned to raise about $1 billion to buy more funds like it. It happened again, as reported in August: Cox offered up to $90 million for shares of five such funds, at an average 26% discount, and got [less than $5 million of orders](https://privateequitywire.com/news/private-credit-investors-reject-deep-discounts-despite-redemption-pressure).

The fund's own board told holders to refuse, because the price was well below what it thought the shares would be worth later. A stub partly answers that objection: the seller no longer gives up everything that comes later.

So what price would make a buyer say yes? One at which they earn the same as by buying outright. Worked out on [a real fund's payouts](https://stub-puce.vercel.app/real-case), with half of the rest for the seller and 10% interest a year for the buyer:

| KBS Legacy, for one share | Bought outright | Bought through Stub |
|---|---|---|
| The buyer pays | $6.19 | **$4.96** |
| The buyer gets back | $8.47 | $6.79 |
| The buyer's return | 37% | **37%** |
| The seller ends with | $6.19 | **$6.63** |

The buyer earns the same and has $1.23 less at risk. The seller ends with about 7% more. **The catch:** the seller gets that $1.23 less on day one, and only comes out ahead if the fund pays well. It is one fund with a good ending, worked out afterwards, and no real buyer has tested it yet. `npm run test:unit` checks these numbers, and the page works them out for other splits.

## How Stub could earn, and what a first real sale needs

Stub charges nothing today: there is no fee in the contract. The simplest one would be a small part of the cash when a seller accepts, because that is the moment both sides have what they came for. For scale: one buyer offered up to [$90 million](https://privateequitywire.com/news/private-credit-investors-reject-deep-discounts-despite-redemption-pressure) for shares of five funds this year. One percent of that would be $0.9 million. That is arithmetic, not a forecast, since most holders refused that offer.

**Who comes first:** issuers whose tokens are already on Stellar and locked, such as the two [I counted](#what-i-measured-on-stellar-mainnet). They have the problem now, and only they can let Stub hold their shares. A fund with a quarterly limit is next: its holders ask for more than it pays.

What stands between this demo and one real sale:

| Step | Where it is today |
|---|---|
| The contract handles approval, freeze, clawback and slow payouts | Done on testnet, with [tests](contracts/sale/src) |
| An issuer can see what it would have to do | Done: [the page for issuers](https://stub-puce.vercel.app/issuers) reads their real token |
| An issuer can open a pool for a fund of their own, on their own terms | Done on testnet, [on the same page](https://stub-puce.vercel.app/issuers), with test shares and test cash |
| An outside audit | Not done |
| One issuer that approves Stub, and its lawyers' view on who may buy | Not done. I have no agreement with anyone |
| A buyer who names a price | Not done. [The price that would match buying outright](#why-would-a-buyer-bid) is worked out |

## What Stub does

You sell the ticket and keep the stub. There are two ways to sell.

### In one press, to the pool

You are stuck in a fund. It says your 10 shares are worth 10.00, and it does not let you out. You press once and have **7.00 USDC, and the stub**. Later the fund pays what it pays:

| The fund pays | You, if you had waited | You, with Stub | The lenders |
|---|---|---|---|
| 100% | 10.00 | **8.50**: 7.00 and a stub of 1.50 | make 1.50 |
| 80% | 8.00 | **7.50**: 7.00 and a stub of 0.50 | make 0.50 |
| 60% | 6.00 | **7.00**: the stub pays nothing | **lose 1.00** |

Before interest, which goes to the lenders. If the fund pays everything it said, waiting would have been better: you pay for having the cash now, and for somebody else carrying the risk. The buyers named below offered 26% and 33% under the stated value, and kept everything that came later.

Private funds are not priced on a market, so there is no price feed here to trust. The pool goes by what the fund itself last said, and buys nothing if that is older than 100 days or above a fixed ceiling. The rest is the discount's job: when the fund pays less, the stub shrinks first, and only then do the lenders lose. All three endings are [a test](contracts/discount/src/test.rs) and a button on the site.

Real sales on testnet: [number 218](https://stub-puce.vercel.app/sale/218), where the fund paid 100% and the seller ended with 8.49, [212](https://stub-puce.vercel.app/sale/212), 80%, and [213](https://stub-puce.vercel.app/sale/213), 60%. In the last one the seller was [paid 7.00](https://stellar.expert/explorer/testnet/tx/c8a4c96588e488918a5bcca6b32afd08ccedf219725665872ea4e1461c85924e) in one transaction, and the pool later [got 6.00 back](https://stellar.expert/explorer/testnet/tx/0aa3c3da586eee7bc97be1cf7ece1c6f803c42b3d070014087f68ad706bd8460).

A second pool is for funds that pay on time at a fixed price. It pays 96%.

Neither pool has an admin. Neither puts more than half of its money into one sale. While the cash waits it earns in Blend's own testnet pool, not a copy of ours. The code is [`contracts/discount`](contracts/discount/src/lib.rs) and [`contracts/pool`](contracts/pool/src/lib.rs), and [any app or contract can call them](docs/for-apps.md).

### For any fund, not only ours

An issuer does not have to ask me to write code. On the [page for issuers](https://stub-puce.vercel.app/issuers) a visitor names a fund and chooses two numbers: what the pool pays at once, 50% to 90%, and the holder's share of the rest, 0% to 90%. Then:

1. Our test issuer creates shares with that name, which need its approval to hold, like the others.
2. **Their own wallet** puts the fund and its pool on Stellar. They are the same two contracts as behind the main button, unchanged.
3. Stub lists the fund, and our test lender puts the first 40 USDC in. Anyone can lend after that.
4. They get a link. A holder who opens it is paid in one press, and the issuer's wallet decides what the fund pays.

Our server cannot make that fund pay, or change what it says. [`lib/own.ts`](lib/own.ts) reads both contracts' code and limits before the page shows them, and [`lib/own-server.ts`](lib/own-server.ts) is all that our server does. Stub's list is still kept by us: see [LIMITS.md](LIMITS.md).

### To the best bidder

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

## Where to look, for each judging question

| Question | Look here |
|---|---|
| **Working product** | [Sell in one press](https://stub-puce.vercel.app/now), about 15 seconds and no wallet, then make the fund pay 60% and see who loses. Follow the link to the one transaction that paid you. [Be the lender](https://stub-puce.vercel.app/lend) on the other side. Then [sell to another person](https://stub-puce.vercel.app/market): set your own terms, send the link, and take their bid. Choose the fund that lets out 40 shares a quarter to see the real problem: you have cash at once, and the buyer waits for the fund's clock. `npm run demo` for your own copy. [What a robot found](https://github.com/Non19614/stub/tree/proof) using the site as a new visitor, failures included |
| **Innovation** | [Sale 218](https://stub-puce.vercel.app/sale/218): the seller is paid at once, and again when the fund pays. The rule that splits the money is [`do_settle`](contracts/sale/src/lib.rs). Keeping a right to a later payment is not a new idea: company takeovers do it with contingent value rights. What Stub adds is doing it for a locked fund token, in the same transaction as the cash, with a contract making the split instead of a promise. Pools that pay cash early for fund shares exist on other chains, and there the seller gives up the rest. In [this one](contracts/discount/src/lib.rs) the seller keeps the stub, which also stands in front of the lenders when the fund pays less. Nobody runs it, and its cash works in Blend while it waits |
| **Market fit** | [The problem](#the-problem), [how Stub could earn and what a first sale needs](#how-stub-could-earn-and-what-a-first-real-sale-needs), [why a buyer would bid](#why-would-a-buyer-bid), [a real fund replayed from its filings](https://stub-puce.vercel.app/real-case), [who is stuck on Stellar today](https://stub-puce.vercel.app/stuck), and [a page for issuers](https://stub-puce.vercel.app/issuers): open a pool for a fund of your own in about 30 seconds, and send its link to a holder. Or enter any Stellar asset or a fund's contract, and see whether Stub can use it. A fund needs [two functions](docs/for-issuers.md) |
| **Code quality** | 176 contract tests, the pools' against [Blend's own compiled code](contracts/pool/src/test.rs) copied from testnet, [229 bugs planted on purpose](scripts/breaks.ts), a check that the live contracts are this source, strict linting of both languages on every push, and [every weakness we know](LIMITS.md) |

## Try it

| Page | What to press | What you should see |
|---|---|---|
| [Sell now](https://stub-puce.vercel.app/now) | One button. Then choose whether the fund pays 100%, 80% or 60% | 7.00 USDC at once for 10 shares. Then a stub of about 1.50, 0.50 or nothing, and what it meant for the lenders |
| [Lend](https://stub-puce.vercel.app/lend) | Choose a pool, put 10 test USDC in, look at what it bought, and take your money out | Your cash goes into Blend. Your part grows or shrinks with what the funds pay |
| [Sell to bidders](https://stub-puce.vercel.app/sell) | Sell, accept, let the fund pay, collect your stub. Or start with your fingerprint | 80 TUSD when you accept. If the fund then pays 100%, about 10 more from your stub |
| [Buy](https://stub-puce.vercel.app/buy) | Pay with test cash, with USDC that crosses from Arc, or with your own MetaMask | With test cash, your bid of 80 is repaid first. If the fund pays 100% at once, you end about 10 ahead. If it pays 70%, you lose 10 |
| [Market](https://stub-puce.vercel.app/market) | Set your lowest price, your share and the buyer's interest, then send the link. To play both sides, open the link in a private window | Their bid appears on your page. Accept, and the cash is yours in the same transaction. Outbid buyers collect their money back. Alone? Bid on one of our two test sales, which are always open, and ask our test seller to accept. In the fund that lets out 40 shares a quarter, three payouts go to the buyer first, and your stub is paid from the last |
| [Open your own fund](https://stub-puce.vercel.app/issuers) | Name it, choose what its pool pays, press once. Open the link in a private window to be a holder, or sell with the same wallet | Five steps, about 30 seconds. Then 7.00 USDC for a holder of 10 shares at 70%. You choose whether your fund pays 100%, 80% or 60% of what it says |
| [Issuers](https://stub-puce.vercel.app/issuers) | Enter a token from Stellar mainnet, or a fund's contract from testnet | What the issuer would have to do, what they keep control of, and whether the two functions are there |
| [Try to break it](https://stub-puce.vercel.app/break) | Send real attacks at your own sale and watch the contract refuse them | "Attack stopped. No money moved." on all four |
| [Real case](https://stub-puce.vercel.app/real-case) | Move a bid and compare three endings of KBS Legacy, from its own filings | With a bid of $5.00 and half of the rest: $6.65 a share. Selling outright paid $6.19, waiting paid $8.47 |
| [Who is stuck on Stellar](https://stub-puce.vercel.app/stuck) | Fund and bond tokens on mainnet: who holds them, until when, and whether anyone is buying | 2 of 26 tokens locked until 2029, with about $464 waiting to buy one and nothing for the other |

Each step on the site links to its transaction.

## What I measured on Stellar mainnet

I counted 29 fund and bond tokens at one ledger, [66171263](https://stub-puce.vercel.app/stuck). Nobody holds 3 of them. Of the other 26, 9 take orders on a published schedule, so nobody is stuck there. 15 give no date for paying holders back. Two are locked for years, with 1,270 addresses between them:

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
  L[Lenders] -->|cash| P[Pool]
  P <-->|lends it out,<br/>takes it back| BL[Blend]
  P -->|bids and is accepted<br/>in one call| C
```

- **Fund shares behave like real ones.** They are regulated Stellar assets: the issuer approves every holder and can freeze or take back shares. Each sale has its own holding contract, so trouble in one sale cannot touch another.
- **Nobody can be blocked by somebody else.** Accept pays the seller directly. All other money is set aside and each person collects their own.
- **The buyer cannot sit on your stub.** After a set date you may cash out too, if the buyer is then paid in full.
- **Both sides can be passed on,** to a wallet that the issuer approves.

| Part of Stellar | What it does here | Code |
|---|---|---|
| Soroban contracts | The auction, the wait and the split | [`contracts/sale`](contracts/sale/src/lib.rs) |
| Blend v2 | Where the pool's cash waits and earns, and where it comes from the moment somebody sells | [`contracts/discount`](contracts/discount/src/lib.rs), [`contracts/pool`](contracts/pool/src/lib.rs) |
| Regulated assets | Approval, freeze and clawback on the shares | [`contracts/holder`](contracts/holder/src/lib.rs) |
| Smart accounts with passkeys | A wallet opened by fingerprint or face, with no fees to pay | [`lib/passkey-wallet.ts`](lib/passkey-wallet.ts) |
| Circle's CCTP | A buyer on another chain pays with their USDC | [`lib/cctp.ts`](lib/cctp.ts) |
| History archive | The mainnet count | [`scripts/stuck.ts`](scripts/stuck.ts) |

## Contracts on testnet

| Contract | Address |
|---|---|
| Stub | [`CB777YQ2…BORASD`](https://stellar.expert/explorer/testnet/contract/CB777YQ2DGYLXSJ577PN43AA6X2QGOWXWHULQYXCXJDHHZ23F2BORASD) |
| Test fund | [`CDBBVYQY…CCSEX`](https://stellar.expert/explorer/testnet/contract/CDBBVYQYRPI7Z56PIHTYP22URTTS6AKQEBQCM5JF4NJEWOJOL3PCCSEX) |
| The pool that pays 70% (`stuckPool`) | [`CBBW4LUY…OHKBNM`](https://stellar.expert/explorer/testnet/contract/CBBW4LUY3FWCZZWIWVGHRMAWROOPTX4RYXL4Z27T2SGOD4RPRQOHKBNM) |
| The fund it buys from, which states its own value | [`CBDRTRIU…RUOKZC`](https://stellar.expert/explorer/testnet/contract/CBDRTRIUUVWQSFPEOBUUB2WLGRZ3MNCYG3SY6JCDTBFAA735ONRUOKZC) |
| The pool that pays 96% | [`CD63KF6M…WUKLOM3`](https://stellar.expert/explorer/testnet/contract/CD63KF6MZ5CRZXKI4WACHFRO6MMNGZT7OJCZFVU725ACUFZEYWUKLOM3) |
| Test fund that lets out 40 shares a quarter | In [`deployment.json`](deployment.json), as `quarterlyFund` |
| The fund that the 96% pool buys from | In [`deployment.json`](deployment.json), as `poolFund` |
| Blend's lending pool, not ours | [`CCEBVDYM…PQ44HGF`](https://stellar.expert/explorer/testnet/contract/CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF) |
| Test fund that pays in USDC | [`CBW7OSKT…IBVSWN`](https://stellar.expert/explorer/testnet/contract/CBW7OSKTQ2U5PYEYXR27NAJX723T63C4YJUN7ZO7TGTCMHHR4WIBVSWN) |

`npm run check:live` reads their code from testnet and compares it with what CI built from this repository.

## What is real and what is test

| | |
|---|---|
| **Real** | The contracts, and every transaction linked on the site. Approval, freeze and clawback on the shares, as Stellar's own asset rules do them. Blend's testnet lending pool, its interest, and its test USDC. Circle's testnet USDC and its bridge from Arc. The fingerprint wallet. The mainnet count. The figures of the real funds, from their SEC filings |
| **Test, made by us** | The fund, its shares and the test cash (TUSD). The buyers on the Sell page, the seller on the Buy page and the buyer on Arc. On the Market page the seller and the bidders are visitors, and our test buyer bids only if the seller asks. Two sales there are ours and say so. The first 500 USDC in each lenders' pool is ours too, borrowed from Blend against test XLM. What the fund says its shares are worth is ours, and what it pays is the visitor's choice. A fund that a visitor opens is a test too: our issuer creates its shares, and our lender supplies its first cash. The issuer, which approves everyone at once; a real one checks who you are |
| **Sped up** | Two of the funds pay when you press a button: the one you are stuck in, and the one for bidders. The quarterly funds run by their own clock, but a quarter lasts 90 seconds. In life it can take years. Interest and dates over years are covered by the contract tests |
| **Assumed** | On the Real case page, the bid and the split are yours to choose. No such sale happened |

## How to run

You need Node 20.20 or newer and git. One command gives you your own working copy on testnet:

```
git clone https://github.com/Non19614/stub.git && cd stub && npm ci
npm run demo
```

Then open http://localhost:3000. The first start takes about five minutes: it makes a throwaway test issuer, copies the live contracts' code from testnet, deploys it for you and builds the site. No Rust, no wallet, no key of yours. USDC from Arc is left out of your copy, because it needs test USDC from a faucet. It works on the [live site](https://stub-puce.vercel.app/buy).

| Environment variable | Needed? | What it is |
|---|---|---|
| `ISSUER_SECRET` | `npm run demo` makes it, in `.env` | The key of the throwaway test issuer. Testnet only |
| `NEW_VISITORS_PER_ADDRESS` | No, 60 if left out | New test wallets a day for one network address |

Checks that need no key and use the live contracts (run `git checkout deployment.json` first if you ran the demo):

```
npm run test:unit        # 90 tests of the app
npm run lint             # finds promises nobody waits for, and unsafe values
npm run a11y             # every live page: accessibility, console errors, sideways scrolling (needs Chrome)
npm run check:live       # the live contracts are this source
npm run visit            # a robot sells, buys and lends on the live site, about 10 minutes (needs Chrome)
```

The contracts need Rust and [Stellar CLI](https://github.com/stellar/stellar-cli) 30.1.0:

```
npm run contracts:test   # 176 tests; the random ones take a minute or two
npm run breaks           # breaks the contracts on purpose, needs cargo-nextest
```

## How it was tested

- **176 contract tests**, including random sequences of every action, and two funds with quarterly limits that Stub was not written for.
- **The pools are tested against the real Blend.** Their tests run Blend's own compiled code with its live numbers, copied from testnet by [`scripts/blend-copy.ts`](scripts/blend-copy.ts).
- **229 bugs planted on purpose**, such as deleting "the seller must sign". The tests notice 226. The other three change nothing that matters.
- **Every page is checked** on a laptop and a phone size with axe, for the WCAG 2.1 A and AA rules it can test. It finds nothing.
- **A robot uses the live site as a new visitor**, a few times a day, and [writes down every result](https://github.com/Non19614/stub/tree/proof), failures included. Since 29 December it also trades with itself in three browsers: one sells, two bid against each other. It also sells in the quarterly fund and waits three times for its clock. Since 30 December it also sells to both pools in one press, makes the fund behind the 70% pool pay 100%, 80% and 60%, and lends. It also opens a pool for a new fund of its own, and sells there from another browser.

## What it does not do

- It is not audited, and it is on testnet only.
- No fund or issuer works with us. A real issuer would have to approve Stub before it could hold restricted shares.
- The lenders trust what the fund says about itself. If it says 100 and pays 60, they lose, and if it never pays, they lose everything they paid for its shares.
- Nobody knows yet what real buyers would bid. They may bid less because you keep a share.
- A seller can bid on their own sale from a second wallet to push the price up.

The full list is in [LIMITS.md](LIMITS.md). Who you have to trust is in [SECURITY.md](SECURITY.md). Outside code is in [PROVENANCE.md](PROVENANCE.md). The design starts from [Saro](https://www.framer.com/marketplace/templates/saro/), a free template by Viyako Design, [measured and rebuilt in our own code](docs/design/system.md).

MIT licence.
