# Security

Stub runs on testnet and is not audited. Do not use it with real money.

## Who you have to trust

| Who | What they can do | What they cannot do |
|---|---|---|
| The contract's admin (us) | Decide which funds can be listed | Move shares or cash of any sale. There is no function for it, and none to change the contract's code |
| The issuer of the shares | Approve, freeze or take back shares, as in real life | Take cash that was set aside for somebody |
| The issuer of the cash | Freeze or take back the cash in the contract, for assets that allow it | |
| The fund | Pay late, pay less, or never pay | Change how a payout is split |
| Blend (for the lenders' pool) | Lose or hold up the cash that waits there, if its contracts have a fault or it has lent everything out | Touch shares, or cash that a seller already has |
| The lenders' pools' maker (us) | Nothing after they were made. They have no admin | Change a price, a limit or a fund, stop them, or take their cash |
| A fund that states its own value | Say too much, and so make the lenders overpay, up to 120% | Take the cash a seller already has |
| The maker of a fund opened on our site | Say what a share is worth, up to 120%, and pay less than that, or never | Change the pool's terms, take its cash, or take the cash a seller already has |
| Our server (demo only) | Stop the demo. It holds the keys of the test issuer, test fund and test buyers | Sign for a visitor's own wallet, or decide what a fund they opened says and pays |

## What the contract promises

Each line has tests in `contracts/sale/src`, and the last three in `contracts/pool/src` and `contracts/discount/src`.

- Nobody can take another person's shares or cash.
- Cash coming in equals cash going out. A sale never pays from another sale's money.
- The buyer is paid first, up to what is owed. The rest is split as agreed when the sale was listed.
- One person's frozen or closed wallet does not stop anyone else from being paid.
- A losing bidder can collect at once, unless the issuer of the cash has frozen it. If the seller disappears, anyone can cancel the sale 24 hours after bidding closes.

- A pool never pays more for a share than its fixed part of what the fund says or pays, and never puts more than half of its cash into one sale.
- No lender can take more than their part, or gain by joining just before a payout.
- A sale to the pool happens completely or not at all: shares locked, cash paid, stub kept.

## Keys

- No secret is in this repository. The build fails if a secret key reaches a browser file (`scripts/check-bundle.ts`).
- The instant test wallet keeps its key in the visitor's browser. That is fine for test money only.
- The fingerprint wallet's key never leaves the visitor's device or password manager.

## What we tried

See "M6: breaking it on purpose" in [LIMITS.md](LIMITS.md). To try it yourself, open the page [Try to break it](https://stub-puce.vercel.app/break).

## Found something?

Please open an issue on GitHub. Only test money is at risk, so there is no need to keep it private.
