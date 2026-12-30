# Use Stub with your own fund

For an issuer of a fund or bond token on Stellar, or a developer who builds for one. Your
holders can then leave early for cash, and you do not have to sell what the fund owns.

Stub is on testnet and is not audited. Nobody has used it with a real fund yet.

## Try it first, without code

On the [page for issuers](https://stub-puce.vercel.app/issuers) you name a test fund, choose what its
pool pays, and get a page for its holders in about 30 seconds. Your browser's wallet runs the fund:
it says what a share is worth, and makes the fund pay. The rest of this guide is for a contract of
your own.

## What your fund's contract needs

Two functions. The [page for issuers](https://stub-puce.vercel.app/issuers) tells you whether a
contract on testnet has them. This is all that Stub calls:

```rust
/// Would `redeem` pay for this sale now? `sale` is Stub's number. You may ignore it.
fn is_open(e: Env, sale: u32) -> bool;

/// Take `n` shares from `holder` and pay it. The amount you return is not trusted:
/// Stub counts the cash that arrives.
fn redeem(e: Env, holder: Address, n: i128, sale: u32) -> i128;
```

`redeem` must call `holder.require_auth()`, take the shares with `transfer(holder, you, n)`
and send the cash to `holder` before it returns. If it cannot pay, it must fail, and then
nothing has happened.

Your price, your windows and your limits stay yours. Stub does not need to know them.

## An example that is not ours

[`test_other_fund.rs`](../contracts/sale/src/test_other_fund.rs) has a second fund, about 50
lines long. It buys shares back for five days once a quarter, 40 shares at most for everyone
together. Private-credit funds often work this way. It knows nothing about Stub, and Stub was
not changed for it. The tests show that:

- a sale of 100 shares is paid over three quarters, and the buyer comes first;
- asking for more than the limit moves nothing;
- two sales can share one quarter's limit, and neither pays for the other;
- a sale that has started goes on even if the fund loses its approval.

Run them: `npm run contracts:test`

## Four steps

1. **Approve the fund.** The admin of the Stub contract calls `approve(fund, shares, cash)`.
   On the contract we deployed that is us, so put your own copy on testnet: `npm run demo:own`.
2. **Approve the holding contract.** If your shares need the issuer's approval, each sale's
   shares need it too. `next_holder(seller)` says where they will be, before the seller lists.
3. **The seller lists** with `list(terms)`: how many shares, the lowest bid, the buyer's
   interest and the seller's part. The code is `listCall` in [`lib/calls.ts`](../lib/calls.ts).
4. **Buyers bid, and the seller accepts.** Every sale has a page of its own that works for any
   buyer: `/sale/<number>`.

## What you keep control of

| You can | What happens to a sale |
|---|---|
| Decide who holds your shares | The buyer never does. The shares stay in the sale's own holding contract until your fund takes them. Stub does not ask you before somebody bids. Passing a sale on to another wallet does need your approval of both wallets |
| Freeze a sale's shares | Nobody can cash out until you end it. Other sales go on |
| Take shares back | The sale goes on with what is left. After a sale, the buyer bears the loss |
| Pay late, or less | The buyer is still paid first. The split does not change |

Who has to trust whom is in [SECURITY.md](../SECURITY.md). What is still weak is in [LIMITS.md](../LIMITS.md).

## Where the code is

| To change | Look in |
|---|---|
| The rules of a sale | `contracts/sale/src/lib.rs` |
| What holds one sale's shares | `contracts/holder/src/lib.rs`, 66 lines |
| Every call and read, typed | `lib/calls.ts`. No keys and no Node, so it also runs in a browser |
| What a seller may choose, and the next bid | `lib/market.ts` |
| Opening a fund on the site | `lib/own.ts` and `lib/own-server.ts`. The contracts are `contracts/stated` and `contracts/discount` |
| Our test fund that pays when you say | `contracts/fund/src/lib.rs` |
| Our test fund that lets out 40 shares a quarter | `contracts/quarterly/src/lib.rs`. It has no admin |

Before you send a change: `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run contracts:test`.
