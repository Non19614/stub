# Who is stuck on Stellar: the rule

Written on 24 December 2026, before the first full count. If the rule changes later, the change and its reason are added at the end; nothing above is edited.

The script is `scripts/stuck.ts`. It only reads. It sends no transaction and uses no key.

## Which tokens are looked at

1. The starting list is every fund or bond issuer named in two published sources: [RedStone's report of 16 October 2026](https://www.redstone.finance/research/next-phase-rwa-stellar-2026/) and Stellar's own pages on [asset issuance](https://stellar.org/asset-issuance), [tokenized assets](https://stellar.org/learn/tokenized-investment-assets) and [government debt](https://stellar.org/blog/ecosystem/the-worlds-government-debt-is-coming-onchain-its-choosing-stellar). Any fund or bond an issuer lists in its own file is then added. This is not every token on Stellar.
2. **The issuer must confirm the address.** The exact address must be in a file or page on the issuer's own domain or code repository, and the script must be able to read it on the day. Names prove nothing: copies of BENJI, USTBL and USDM1 exist under other issuers.
3. It must be a share of a fund, a bond or note, or a wrapper that stands for one of these, in the issuer's own words. Stocks, gold, real estate, receivables, stablecoins and zero-yield tokens are left out.
4. A token nobody holds at the ledger is listed as "nobody holds it", not counted.
5. A named token that fails point 2 is shown on the page as "address not confirmed", with the reason, so that nothing disappears quietly.

## One ledger

Every count is taken from one ledger: a checkpoint in Stellar's public history archive. Its number, date and hash are saved. The script checks:

- each downloaded file against the SHA-256 hash in its name
- all those hashes together against the bucket list hash inside the ledger's header
- the header against its own hash

If one check fails, the run stops.

## Who is a holder

- A holder is an **address** with a balance above zero at that ledger, not counting the issuer. An address is not a person: one person can have many, and one address can hold for many people.
- Ordinary accounts, contracts and pools are counted separately. A **pool** is a classic liquidity pool, or a contract with a `swap` or `exchange` function that holds the token together with USDC, EURC or XLM. Any other contract is a **contract**; some are personal wallets.
- When a balance is in several archive files, only the newest counts. A newer deletion removes it.
- Balances moved to the archived-state files count, and their number is shown. Their owners still own them.
- Tokens in claimable balances are not counted: nobody has taken them yet.
- **Check for contract tokens:** all balances found must add up exactly to the total supply the token itself stores at the same ledger. If they do not, or it stores none, holders are "not measured".

## Check of the method, with the difference allowed

USDY, CETES and BB1 are counted twice: from the archive, and from Stellar's free server (Horizon) a few minutes later. The run says FAILED and stops if any of these is broken:

1. **Unchanged balances match exactly.** Every balance that Horizon says was last changed at or before our ledger must be in the archive, with the same amount.
2. **The count may differ by at most 0.5% of the holders, or by 3, whichever is larger.**
3. **At most 5% of the holders, or 3, may have changed after our ledger**, because rule 1 cannot check those.

## Value

- Value is the tokens found at that ledger, in accounts, contracts and pools, times the price **the issuer publishes** (its own API, or the price contract its documents name). The price has its own time, which is saved. A price read later than the ledger is not a price at the ledger.
- It is shown in the token's own currency. Euro reference rates of the European Central Bank for that day are used only for the market test below.
- If the issuer publishes no current price we can read, value is "not published". Par value is not used in its place.

## Next redemption date

- For a fund that deals every business day: the next day it takes orders, from its published cut-off time and list of closed days.
- For a bond: the maturity date in its terms.
- If the issuer explains redemption but gives no date or schedule, it is "no date published", with a link to its words.

## What counts as an on-chain market

Measured at the same ledger, from:

- **Bids** on the Stellar exchange by anyone but the issuer, paying in USDC, EURC or XLM. If the issuer publishes a price, only bids at 90% of it or better count.
- **Pools** holding the token together with USDC, EURC or XLM. The money side counts.

| Result | Meaning |
|---|---|
| Yes | $1,000 or more is waiting in those bids and pools together |
| Thin | More than nothing, but under $1,000 |
| None | Nothing |

XLM is valued with the largest XLM and USDC classic pool at the same ledger. This says that a market exists, not that a large sale would get a good price. Pools that deal in other tokens only, and markets away from Stellar, are not counted.

## Words used when a number is missing

- **not measured**: we could not count it, or our own check failed.
- **not published**: the issuer should publish it and we found nothing.

Nothing is ever estimated.

## Changes after the first full run (24 December 2026)

No counting rule changed. An outside full run gave the right counts and then
crashed in the market step, before anything was saved.

1. **Refused requests are tried again.** The public server answered "too many
   requests". Each question is now asked up to 8 times, waiting longer each time.
2. **Holder counts are saved before the market step**, in a file marked incomplete.
3. **The evidence behind each market result is saved:** every pool and bid that was
   counted, with its address, price and dollars. Before, only totals were kept.
4. **A token that stores no supply is asked for it.** If it answers zero and no
   balance was found, it is "nobody holds it". This moved eurUSTBL, eurUKTBL and
   HYB out of "not measured".
5. **Prices keep two dates:** the day the price is for, and when it was put out. On
   24 December Spiko had already put out EUTBL's price for 27 December. Its
   documents do not explain the date, so the page shows both.
6. **Tokens are in three groups:** a published schedule, locked until a date, and no
   date published. No market does not mean stuck: Spiko's funds have no market on
   Stellar and take orders every business day.
7. **No published price** (SPX, BB1, USDM1): any bid counts, however low. The result
   file marks these, and the page says so for the locked ones.
8. **Values are never added up across tokens.** Some wrap others.
9. **The same ledger can be counted again:** `npm run stuck -- --ledger <number>`
   compares every token with the published file. Pools are included in that total,
   so it can be a little higher than the number of addresses on the page.
   This second count does not repeat prices, markets or the check against Horizon,
   because those have changed since.

Checked on 24 December 2026: the published ledger, 66171263, was counted twice. All
29 tokens matched.
