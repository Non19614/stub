# A first pilot: BB1, a bond that is on Stellar today

One page on what a first real sale would take, for one token that people are really locked into. **Bitbond does not work with me, and I have not asked them yet.** This is what I would ask.

## Why this token

[BB1](https://bitbondsto.com/.well-known/stellar.toml) is a bond of Bitbond Finance in Berlin, sold in 2019 and due on **1 July 2029**. It pays 4% a year and a share of profits. Its holders have [no ordinary right to end it early](https://www.bitbondsto.com/files/bitbond-sto-prospectus.pdf). Only the issuer may, once a year.

- **1,169 addresses hold it**, out of the 1,270 in the two locked tokens [I counted](details.md#what-i-measured-on-stellar-mainnet).
- **There is almost nobody to sell to.** All the money waiting to buy it on Stellar was about $464, for 2.7 million tokens of €1 each.
- **Its issuer does not have to approve a holder.** [Its account](https://horizon.stellar.org/accounts/GD5J6HLF5666X4AZLTFTXLY46J5SW7EXRKBLEYPJP33S33MXZGV6CWFN) has no approval, freeze or clawback switched on. So Stub's holding contract could lock BB1 without anybody's key. The other locked token, SPX, has all three, and 101 holders.

## What stops it today

BB1 is paid by the issuer sending lumens to [whoever holds it at 12:00 on the day](https://www.bitbondsto.com/files/bitbond-sto-prospectus.pdf). Stub works the other way: its contract hands the shares to the fund and gets cash in the same call. So three things are missing, and only the issuer can settle the first two.

| What is missing | What would fill it | Who |
|---|---|---|
| A contract that pays when a token is handed in | A paying agent of about 50 lines, with the [two functions Stub calls](for-issuers.md#what-your-funds-contract-needs). The issuer puts the money for these tokens in it on the due date | I write it, they fund it |
| Interest while the bond is locked | It would go to the holding contract, which cannot pass it on. They would have to pay it to the agent too, and Stub would need to split it. **Stub does not do this today** | Both |
| A price | Nobody publishes what BB1 is worth, so the pools cannot buy it: they go by what a fund says. A seller would use the [Market](https://stub-puce.vercel.app/market), and name their own price | The seller and a buyer |

## What I would ask Bitbond

1. Are you still paying the interest, and from which account? I looked at the latest 200 payments of both accounts that your file names, back to November 2025, and saw none to holders. You may pay from another account.
2. May a contract hold BB1 and be paid as its holder?
3. Would you pay what is due on these tokens into the paying agent instead?
4. Does your lawyer see the stub, a right to part of a later payment, as a security of its own? Who may buy the tokens, and in which countries?

They would give up nothing and sell nothing. They pay the same money on the same day, to another address.

## What a first real sale needs

| Step | Done? |
|---|---|
| A holding contract that handles approval, freeze, clawback and slow payouts | Yes, on testnet, with [tests](../contracts/sale/src) |
| The paying agent, and interest that is split | No |
| Yes from the issuer, and a lawyer's answer to question 4 | No |
| An audit by somebody outside | No |
| One holder who wants cash, and one buyer who names a price | No |
| The first sale: small, one holder, one buyer, on mainnet | Last of all |

If Bitbond says no, nothing here works for BB1. SPX's issuer would be next, and there approval comes first.

**Later:** VALTS, a private credit fund whose first network is Stellar. It fits Stub better, because it says what a share is worth and lets only some people out each quarter. [Why, and what it would take](../README.md#the-problem). They don't work with me either.

## Check it yourself

- The count: `npm run stuck -- --ledger 66171263`, or [the page](https://stub-puce.vercel.app/stuck).
- The issuer's switches: `curl -s https://horizon.stellar.org/accounts/GD5J6HLF5666X4AZLTFTXLY46J5SW7EXRKBLEYPJP33S33MXZGV6CWFN | grep -A5 flags`, read on 1 January 2027.
