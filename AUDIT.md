# Our own audit

**Nobody outside has audited Stub.** This is what I and the reviews I asked for (all by AI, Claude) found, and what I did about it. A review is not an audit. Every fault here was fixed before today's live contracts were made, and each has a test that fails if it comes back.

Run them all: `npm run contracts:test`. The names below are the tests' names.

| What was wrong | What could have happened | The fix | The test |
|---|---|---|---|
| Payments were sent straight to people | One frozen wallet stops the sale for everybody else | A payment that cannot be made waits as a credit | `gap1_frozen_outbid_bidder_does_not_block_others` |
| Waiting had no price | A buyer waits for free, and the seller pays for it | Interest, at a rate the seller sets | `gap2_waiting_must_have_a_price` |
| Bids could be won in the last second | A buyer wins below what others would pay | A late bid adds five minutes, up to 30 | `gap5_a_bid_in_the_last_five_minutes_adds_five_minutes` |
| A sale could stay open for ever | A bidder's cash is stuck if the seller disappears | Anyone can close it after the date | `gap6_anyone_closes_an_expired_sale` |
| Any fund could be listed | A seller lists a fund they control, takes the cash, and it never pays | Only approved funds | `fix1_unapproved_fund_is_refused` |
| The closing date had no limits | A sale that has ended already, or never ends | In the future, and within 30 days | `fix2_bad_close_times_refused` |
| Interest ran on money already repaid | The buyer is paid too much, out of the stub | Interest only on what is still owed | `fix3_interest_only_on_unpaid_balance` |
| The buyer could delay | They wait while interest eats the stub | Anyone can stop the interest once the fund pays | `fix4_mark_payable_freezes_interest` |
| The limit on the rate was not the one intended | A rate above 100% a year | A limit of 100% a year | `fix5_rate_cap_is_100_percent` |
| Stopped interest never started again | The fund shuts, and the buyer waits for nothing | It runs again when the fund shuts | `r1_interest_resumes_when_the_fund_shuts_again` |
| Interest was charged on interest | Many small payouts cost the seller more than one large one | Interest and the amount owed are kept apart | `r2_many_small_settles_equal_one` |
| A payout had no lowest price | Shares are cashed out for almost nothing | The caller signs the least they accept | `r3_min_received_is_enforced` |
| The seller's own date had no limit | It is set so late that the seller can never cash out | At most one year after bidding ends | `r4_seller_cutoff_has_a_maximum` |
| The winner could walk away | They bid 300 against an honest 80, cancel after the close, and the seller has lost the 80 | For 24 hours after the close, only the seller can accept or cancel | `buyer_wins_with_a_huge_bid_then_cancels` |
| All sales' shares were in one place | The issuer freezes one sale, and every sale stops | Each sale has a holding contract of its own | `freeze_after_accept` |

## A fault in the tests

I deleted "only the admin approves a fund" from the contract on purpose, and its own tests still passed. The live test noticed. Now both do: `only_the_admin_changes_the_list_of_funds`.

That is why [`scripts/breaks.ts`](scripts/breaks.ts) plants 234 bugs, one at a time. The tests catch 231. The other three change nothing that matters: [which, and why](LIMITS.md#m6-breaking-it-on-purpose).

## Not fixed

- **A lender trusts what the fund says it is worth.** If it pays less than the pool did, the lenders lose.
- **An issuer can take shares back after the sale.** The buyer loses them. The page says so before anyone bids.
- **A seller can bid on their own sale** from a second wallet, to push the price up.
- **All bids and payments wait in one cash balance.** If the cash's issuer froze it, every sale would wait.

The whole list, with everything I tried, is in [LIMITS.md](LIMITS.md).
