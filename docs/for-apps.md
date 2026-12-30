# Sell or lend from your own app

**The quickest way is [the kit](../kit): one file, four calls, and an example app.** Below are the
contracts' own calls, for any language.

There are three lenders' pools, and anyone can call them. There is no key, no sign-up and no
server of ours in between. Their addresses are in [`deployment.json`](../deployment.json):
`stuckPool` and `pool60` pay 70% and 60% of what the fund says a share is worth, and `pool` pays 96% of a price that
never changes. All have the calls below.
This is Stellar testnet only, and it is not audited.

## Sell locked shares in one call

```rust
fn sell_now(seller: Address, count: i128, min_cash: i128, close: u64) -> (u32, i128)
```

| Argument | What to send |
|---|---|
| `seller` | Who holds the shares and signs |
| `count` | Shares, in their smallest unit. Ask `quote(count)` first to see the cash |
| `min_cash` | The least you accept. Below it, nothing happens |
| `close` | Any time in the next 30 days, in unix seconds. A day after it, the seller may make the fund pay, if that repays the pool |

It returns the number of the sale in Stub and the cash that was paid. The seller now owns the
stub. When the fund pays, `withdraw(cash, seller)` on the Stub contract brings it to them.

With this repository's own helpers, as the site does it:

```ts
import { STUCK, sellNowCall } from "../lib/pool";
import { sendCall } from "../lib/stellar";

const inAnHour = Math.floor(Date.now() / 1000) + 3600;
const sold = await sendCall(seller, sellNowCall(STUCK.pool, seller.publicKey(), count, minCash, inAnHour), true);
```

**Before the first call:** the shares are regulated, so their issuer has to approve the
contract that will hold them. Its address is known in advance: `next_holder(seller)` on the
Stub contract. On the demo site our test issuer does this for you.

**If two people sell in the same few seconds**, the second transaction is refused and nothing
moves. Send it again.

## Lend

| Call | What it does |
|---|---|
| `deposit(lender, cash)` | Puts cash in, at least 1 USDC, and lends it out in Blend. Returns units |
| `leave(lender, units, min_cash)` | Takes cash out for units, as far as it is in Blend now |
| `collect(sale)` | Anyone may call it. The fund pays for what it buys back now, and the pool lends that out again |
| `state()`, `units(lender)`, `claim(sale)`, `nth(n)` | Read the pool, a lender's part, one purchase, and the n-th purchase |

## A pool for another fund

Deploy [`contracts/discount`](../contracts/discount/src/lib.rs) with four things: a Stub contract,
a Blend v2 pool, the fund, and your limits. The shares and the cash are read from the fund.
Besides the [two functions Stub needs](for-issuers.md), the fund has to answer two more:

| Function | What it returns |
|---|---|
| `meta()` | The fund's `admin`, `shares` and `cash` |
| `value()` | What a share is worth, in hundredths of a percent of one unit of cash, and when that was said |

[`contracts/stated`](../contracts/stated/src/lib.rs) is a complete example. For a fund whose
price is fixed in its code, use [`contracts/pool`](../contracts/pool/src/lib.rs) instead, with
`rules()` and `room(holder)` as in [`contracts/quarterly`](../contracts/quarterly/src/lib.rs).
