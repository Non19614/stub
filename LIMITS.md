# Limits

Honest list of what Stub does not do and where it is still weak. Updated after
every milestone by attacking our own work.

## Always true (testnet demo)

- **Testnet only.** No real money moves. Never run this against a real asset you
  care about.
- **Not audited.** No third party has reviewed the contract.
- **Stand-ins (build plan §8).** On testnet there is no real issuer, so the fund
  share, the issuer's cash-out desk (`contracts/fund`) and the demo bidders are
  ours and are labelled "test". Demo bids are test bids, never demand.
- If the fund never pays above the buyer's protected amount, the stub is worth
  nothing. That is the honest downside, not a bug.

## The demo page

- **The visitor limit is per network address.** One address can make 20 new test
  wallets a day, and each wallet gets 40 server steps, about 8 sales. Clearing browser data does not
  reset it: every new wallet uses up a testnet account that can only be created
  once, so the ledger does the counting. People who share one address (an office,
  a conference) share the 20. Someone with many addresses can still get past it.
  The address comes from a header that Vercel sets itself. On a host that lets
  visitors set it, this limit would not hold.
- **Every request to our server is signed by the visitor's wallet**, for one step,
  sale and percent, and runs out after 60 seconds. Within that time,
  somebody who got hold of the whole request could send it again: hand the same
  wallet another 100 test shares, or open or shut the test fund for that sale
  again. A bid or a cash-out does nothing the second time. It cannot change the
  step, sale, percent or wallet.
- **The automatic interest check is not constant.** Our server restarts the
  buyer's interest after a fund shuts, but only once a day and while somebody has
  a sale page open. Anyone can press "Restart interest" sooner.
- **Test accounts are refilled by our server** after a sale is cashed out, and once
  a day. If the testnet faucet is down for long, new sales will stop.
- **The test wallet's key is kept in the visitor's browser storage.** That is fine
  for test money and wrong for real money. Passkeys replace it in M4.
- **The seller waits for our server.** Our server holds the issuer's, test fund's and
  test buyers' keys. If it stops, a demo sale waits; it can do nothing with the
  visitor's own wallet.
- **Many people listing in the same few seconds.** A listing names the next 16
  sale numbers in advance, and is tried twice. Six at once was tested; more than
  that was not. Anyone calling `list` without this can be refused when somebody
  else lists first, because the contract numbers sales one after another. No
  shares move when that happens.
- **Known package warning.** `npm audit` reports `axios`, which
  `@stellar/stellar-sdk` 17.5.0 installs for its separate `/axios` version. We
  import the standard version. The only offered fix is an older major version of
  the SDK, so it is not applied.

## After the second review (3 problems fixed)

Each was written as a failing test first (names start `r1`, `r2`, `r3`, `r4`).

1. **Interest stopped forever.** `mark_payable` used to stop interest for good,
   even if the fund shut again. Now interest stops only while the fund is
   recorded as open. Once it shuts, anyone may call `mark_closed` and interest
   resumes. `settle` also notices if the fund shut during a partial payout.
2. **Interest on interest.** Unpaid principal and unpaid interest are stored
   apart and interest is charged on principal only. A payout covers interest
   first, then principal. 360 one-unit payouts now split like a single payment.
3. **Terrible price.** `settle` and `settle_by_seller` take `min_received` and
   refuse a payout below it. A payout of zero is always refused.
4. **Seller cutoff.** `seller_cutoff` can be at most one year after bids close.

What is still weak:

- **Either side can still choose a poor price.** `min_received` protects the
  caller from a surprise, not the other side from the caller. The buyer may cash
  out at any price above zero, which can leave the seller no stub. Once the buyer
  is paid in full, the seller may cash out the rest at any price above zero after
  the cutoff, and the buyer's share of it shrinks too. Both lose by doing it.
- **Interest resumes from the `mark_closed` call, not from when the fund shut.**
  Time in between is lost to the buyer. If the fund shuts and reopens before
  anyone calls it, the whole gap is lost. The sale page warns the buyer as soon as
  the contract and the fund disagree, but somebody has to be looking.
- **Accepting does not move the cash by itself.** `accept` records the seller's
  cash as theirs; it reaches their wallet with `withdraw`, a second transaction.
- **Splitting a payout can round the stub down.** Each payout rounds the seller's
  share down by less than one unit (0.0000001 TUSD). A buyer could cash out one
  unit at a time to exploit this, at a network fee far larger than the gain.
- **Correction to an earlier report.** Some refusals in the first live proof
  (unapproved fund, bad closing dates, too early, buyer left short, frozen
  withdrawals) were caught by simulation and never reached the network. The live
  test now puts every refusal on the ledger and fails if one has no transaction.

## After the security review (5 breaks fixed)

An outside review broke the contract five ways. Each was reproduced as a failing
test first, then fixed; fixes 1–4 are also proven live over testnet with real
signed transactions (`npm run test:live`). The second review above changed
fixes 3 and 4; where they differ, the text above is current.

1. **Fake fund.** A sale may now only use a fund+shares+cash triple that the
   admin has **approved** (`approve`/`revoke`/`is_approved`). An unapproved fund
   is refused at `list` (`NotApproved`). The check is at listing only, so
   revoking a triple never disturbs a sale already running.
2. **Endless / past auction.** `bids_close` must be in the future and within
   `MAX_AUCTION_SECS` (30 days), and `seller_cutoff` cannot precede it
   (`BadClose`). A sale always becomes closeable, so gap 6 truly holds.
3. **Interest on repaid money.** Interest is charged only on principal the buyer
   has not had back. Money already returned stops earning. (The effect over a
   year is a unit test, because testnet cannot fast-forward. The live check
   compares the split exactly.)
4. **Buyer delay.** Once the fund can pay, **anyone** may `mark_payable` to
   stop the buyer's interest while the fund stays open. After `seller_cutoff` the seller may also
   `settle_by_seller`, but only if the payout leaves the buyer paid in full
   (`TooEarly` before the cutoff, `NotFull` if it would leave them short).
5. **Rate cap.** `MAX_RATE_BPS` is now 10_000 (100%/yr), matching its intent.

### Who controls the approved-fund list

The **admin address passed to the Stub constructor** controls `approve` and
`revoke`; nobody else can change the list. In this testnet demo the admin is our
deployer / stand-in issuer key. In a real deployment it must be the asset issuer
or a governance controller (e.g. a multisig), and the approved triples must be
the real regulated fund + share + USDC contracts. The admin can add or remove
funds for **new** sales but cannot touch funds locked in sales already listed.

New honest notes from this round:

- A buyer earns the few seconds of interest between `accept` and `mark_payable`
  — tiny and correct, but it means the seller's stub is a hair under a round
  number in live runs (seen as 9.9999987 instead of 10.0).
- Simple (not compound) interest, capped at 100%/yr, over at most a 30-day
  auction plus the holding period.
- `mark_payable` trusts the sale's fund to report `is_open` honestly — safe
  because that fund was on the approved list when the sale was listed.

## After M1 (contract + live proof)

Gaps 1, 2 and 6 are closed. Each was written as a failing test first, then
fixed; the auth/permission and frozen-trustline claims are *also* proven live
over testnet with real signed transactions (`npm run test:live`).

What was attacked and held:

- A frozen trustline on the **outbid bidder, the seller, or the winning buyer**
  never blocks anyone else — every payout is a credit the owner withdraws.
- A **stranger** cannot close a live sale, but can close an expired one; the
  bidder's cash is then withdrawable. Proven with a real stranger signature.
- Two sales settle **at once** at different desk rates without touching each
  other (per-sale key).

Honest weaknesses found while attacking M1 (tracked for M2+):

- **Simple, not compound, interest.** The buyer's claim grows by simple
  interest on unpaid principal (`accrue` in `contracts/sale/src/lib.rs`). Over
  long horizons this is below a compounding curve. Deliberate and documented; revisit if needed.
- **`cancel` after close is open to anyone.** A third party can close a sale the
  seller meant to accept late. Mitigation for now: accept before `bids_close`.
  A short seller-grace window is a candidate for M2.
- **Shared desk cash pool (test stand-in).** The test fund desk sets the *rate*
  per sale but pays from one cash pool. Paying strictly from each sale's own
  money (build-plan gap 4) is M2. On testnet the desk is funded generously.
- **Issuer transactions at once.** Two transactions sent from the issuer account
  at the same time clash on its sequence number. The live test sends them one at
  a time. The server never sends from the issuer account: a per-visitor account
  sends, and the issuer only signs its part.
- **`rate_bps` is capped** at `MAX_RATE_BPS` so accretion cannot overflow on
  absurd input; an extreme-but-legal rate is still allowed.

Still open, by milestone (build-plan §4):

- Issuer freeze/clawback of the *locked* shares, pay only from each sale's own
  money (gap 4) — M2.
- Last-second bid extension (gap 5) — M2.
- Transfer of the stub or the buyer's claim (gap 7) — M2.
- Rounding/dust fuzzing (gap 9) — M2. Split uses integer division; a residual
  unit currently rounds to the buyer. To be proven clean by randomised tests.

## After M0 (setup)

The M0 contract was the proven core written fresh, with gaps 1, 2 and 6 left
open on purpose so the fixes could be shown landing against failing tests.
