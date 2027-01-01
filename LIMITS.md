# Limits

Honest list of what Stub does not do and where it is still weak. Updated after
every milestone by attacking our own work.

## Always true (testnet demo)

- **Testnet only.** No real money moves. Never run this against a real asset you
  care about.
- **Not audited** by anyone outside. [AUDIT.md](AUDIT.md) is our own list of faults.
- **Stand-ins (build plan §8).** On testnet there is no real issuer, so the fund
  share, the issuer's cash-out desk (`contracts/fund`) and the demo bidders are
  ours and are labelled "test". Demo bids are test bids, never demand.
- If the fund never pays above the buyer's protected amount, the stub is worth
  nothing. That is the honest downside, not a bug.
- **Stellar Registry names are in the open channel.** `unverified/stub-sale` and the
  others can be taken by anyone first, and the registry checks no source. What makes
  them worth something is that their hashes match the live contracts and the build
  that GitHub signed. Only the key that published a name can publish its next version.
  A changed contract needs a new version in `lib/registry.ts`, then `npm run registry`.

## The demo page

- **The visitor limit is per network address.** One address can make 60 new test
  wallets a day, and each wallet gets 40 server steps, about 8 sales. Clearing browser data does not
  reset it: every new wallet uses up a testnet account that can only be created
  once, so the ledger does the counting. People who share one address (an office,
  a conference) share the 60. Someone with many addresses can still get past it.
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
  for test money and wrong for real money. Visitors can choose a passkey wallet instead.
- **The seller waits for our server.** Our server holds the issuer's, test fund's and
  test buyers' keys. If it stops, a demo sale waits; it can do nothing with the
  visitor's own wallet.
- **Approvals by the test issuer are limited per visitor place.** With the M2
  contract our server pays for them, so each uses a one-time number that the ledger
  accepts only once (`tests/live/permit.ts`). Clearing browser data does not help.
- **Many people listing in the same few seconds.** A listing names the next 16
  sale numbers in advance, and is tried twice. Six at once was tested; more than
  that was not. Anyone calling `list` without this can be refused when somebody
  else lists first, because the contract numbers sales one after another. No
  shares move when that happens.
- **Known package warning.** `npm audit` reports `axios`, which
  `@stellar/stellar-sdk` 17.5.0 installs for its separate `/axios` version. We
  import the standard version. The only offered fix is an older major version of
  the SDK, so it is not applied.

## A bid from another chain

- **The buyer on Arc is ours.** It is a real account on Circle's testnet with real testnet
  USDC, and the page says whose it is. It shows that the money can cross. It is not demand.
- **It is Circle's own bridge, on testnet.** If Circle's service or Arc is down, this way of
  bidding stops and the other two still work. On 31 December 2026 Circle took longer than the 40
  seconds the page waited, and the robot wrote down its first fault. The USDC was not lost: Circle
  confirmed it later. The page now waits about two minutes, and then asks the visitor to try again.
- **The money goes to the visitor's wallet first, and they bid with it.** The transfer and
  the bid are separate transactions, so somebody else could bid in between. The USDC is
  then still theirs.
- **It is a few cents.** One bid is 0.08 USDC for a tenth of a share, so that free faucet
  money lasts. When ours runs out, the page says so.
- **Our buyer pays only while a visitor's test seller has listed fewer than 3 sales.**
  Each one spends some of our test USDC. With your own USDC the limit is 8.
- **Our server decides who gets a delivery it pays for:** only the visitor's own wallet,
  read from the message Circle signed (`lib/cctp.ts`).

- **Your own wallet on Arc is optional.** The page asks it for one bid's worth and no more:
  it lets the bridge take 0.08 USDC, then sends it. Both are ordinary transactions you
  approve, and we never see the wallet's key. `tests/live/own-wallet.ts` checks this with a
  stand-in for MetaMask that signs with a test key. The real MetaMask was used once, by the
  builder, on 25 December 2026
  ([on Arc](https://explorer.testnet.arc.io/tx/0x9c0f81e37ef344258fa974615cf098a760b4c407f09b62c304a9b542c9c6348c)).
  His first try failed before anything was sent, and the page did not say why. We changed
  three things that could cause it, and do not know which one did. Other wallets are not tested.
- **Clear the browser's data while your USDC is crossing and it is lost.** It arrives at the
  test wallet this browser made, and only this browser has that key.

## The pool for funds people are stuck in

- **The lenders have to trust what the fund says.** There is no market price for a share like
  this, so the pool goes by the fund's own last word. A fund that says 100 and pays 60 costs
  them money, and one that says 119 to be bought at a better price costs them more. All that
  stands against it is the discount, a fixed ceiling of 120%, and a last word that is no older
  than 100 days.
- **If the fund never pays, the lenders lose all they paid.** The seller keeps the cash. A real
  pool would have to choose its funds with care, and this one leaves that to whoever makes it.
- **The 70% is our choice, and for lenders it is about break-even.** It lies between what two sets of
  real buyers [offered](docs/details.md#why-would-a-buyer-bid). It failed our first test: on
  [ten real funds](docs/measure/ten-funds.md) lenders would have lost 6.9% in all, and lost on three.
  On [13 others](docs/measure/guarantee.md) they would have made 17.1%. All 23 together: 6.7%, or 1.7%
  without BRIX, which paid more than twice what it had said. That is before interest and before the
  wait, so it is not a good return. One more bad fund, Realmark V, could not be counted: as a total
  loss it takes the 6.7% to 2.2%, and the 1.7% to a loss of 2.7%. No market has tested this price.
- **The 60% pool buys from the same fund, for less.** We worked out 60% after seeing those results, so
  it has passed no test, and lenders would still have lost on 4 of the 23. A seller who sees both
  prices takes 70%, so on this site the 60% pool buys only when somebody comes to it on purpose.
  Its first cash is ours.
- **When a fund starts to pay less than it said, the first to leave does better.** Until
  somebody calls `collect`, that sale still counts at what it cost, or at the fund's last word
  if that is lower. Our page calls it in the next step, our server does too, and anyone can.
- **When the fund says nothing the pool can use, waiting shares count for nothing** to somebody
  who leaves. They can still go, and `min_cash` protects them from a surprise.
- **`collect` takes whatever the fund pays**, as any holder has to. Only a payout of nothing
  is refused, and then the shares stay.
- **On the site the visitor decides what the fund pays.** That is a demonstration, and not a
  forecast. If they leave without choosing, it pays in full after 15 minutes, when our server
  next runs. Our test lender fills the pool up again if visitors empty it.

## A fund that a visitor opens

- **It is a test fund.** Our test issuer creates its shares, and gives 10 of them to anyone who
  opens its page. A real issuer has shares and holders already.
- **We keep Stub's list, and add the fund.** Whoever deploys Stub decides which funds may be sold.
  Here our server adds any fund that runs exactly our two contracts, within the limits on the page.
  A real list needs somebody to look at each fund, because the lenders trust what it says.
- **Only `contracts/stated` can be opened this way.** A fund with rules of its own needs the
  functions in [docs/for-apps.md](docs/for-apps.md), and its maker deploys the pool themselves.
- **Its maker can say too much, or pay too little.** Then the lenders lose, and there the first
  lender is us. A holder keeps the cash. That is what the pool is for, not a fault in it.
- **The first cash is small**, 40 test USDC, so at 70% about five sales can wait for the fund at once.
  Our server lends to three pools for each visitor, and gives a fund the cash for each payout.
- **If its maker never pays, those sales wait.** Our server pays out our own fund after 15
  minutes, but it cannot make somebody else's fund pay.
- **The fund belongs to one browser.** If its data is cleared, nobody can say what it pays. The
  fingerprint wallet cannot open one, because our server pays only for calls it knows.
- **The four letters and digits after the name** keep two funds' shares apart. The name itself is
  not checked: anyone can call their test fund anything.

## The pool for funds that pay on time

Most of this is true of all three pools.

- **It suits one kind of fund.** It pays 96% of a price that is fixed in the fund's own code.
  A real fund's value moves, so a real pool would need a price source and a way to handle a
  late or wrong price. This one refuses the question instead of answering it badly.
- **The 96%, the 10% interest and the even split are our choices**, made for the demo. Nobody
  can change them, us included, and nothing says a real lender would accept them.
- **If the fund does not pay, the lenders lose.** The seller keeps the cash. The pool does not
  put more than half of its money into one sale, but many sales of one bad fund add up.
- **A lender may have to wait.** They can take out what is in Blend. While much of the pool is
  in shares, the rest comes back only when the fund pays.
- **Joining and leaving again can cost a little.** Who joins pays for waiting shares at the
  most they can bring in, and who leaves gets what they cost. That stops people from joining
  just before a payout, and it is why a short stay can end a little below what was put in. In
  the 70% pool it costs more (and in the 60% pool, more again): a sale of 10 shares counts as 8.50 for who joins and 7.00 for who
  leaves, so the more shares wait, the more it costs. The page shows the cost of joining.
- **It carries Blend's risk.** It only lends there and never borrows, but a loss in Blend, or
  a day on which Blend has lent everything out, would hit it too. Blend's contracts are not ours.
- **Shares taken back count as a loss when somebody calls `collect`**, not at that second.
  A lender who leaves in between is paid as if nothing had happened, and the others bear it.
  Our server and the page call it, and so can anyone.
- **One such sale can land in each ledger**, about every five seconds. The seller's signature
  names the sale's number, so if somebody else's sale takes it first, the network refuses this
  one, nothing moves, and the page sends it again after a short wait. Eight people pressing at
  once all sold: the first in 13 seconds, the last in 53. With a fingerprint wallet the visitor
  has to confirm again. A busier market would need a queue.
- **The lenders so far are us and visitors with test money.** Our server puts it back to work
  when the site is used, and once a day. The test USDC is borrowed from Blend's testnet pool.
- **Test USDC can run short.** Nobody can make more of Blend's, and Blend lends out 95% of what it has and no
  more. On 1 January 2027 it stood at 94.8%, and a new copy of Stub (`npm run demo:own`) could not start: it
  asked for 4,300. It now asks for about 400, and buys it on Stellar's own exchange when Blend is full. That has
  less of it, so on a bad day a new copy can still fail. The live pools have their own.

## The passkey wallet

- **The kit is not audited.** We use Stellar's Smart Account Kit 0.11.1 and
  OpenZeppelin's smart account contract. The kit's own notice says its code has had no
  outside review, and that the contracts are later versions than the audited ones.
- **Tried on three real devices**, on 25 December 2026: a Mac, an iPhone 14 Pro Max and a
  Samsung Galaxy Note10+. Other devices are not tested. The repeatable test uses Chrome
  with a simulated fingerprint reader (`tests/live/passkey.ts`).
- **The wallet's key in the browser is not the passkey.** It only signs requests to our
  server. With it, somebody could open the test fund for this wallet's own sale. They
  could not sell, bid, or move money: only the passkey signs for that.
- **Clear the browser's data and we do not find the wallet again.** The passkey stays on
  the device, but the site makes a new wallet. The same on a second device.
- **A passkey belongs to one web address.** If this site moves, these wallets stay behind.
- **Our server pays for two things only:** making this one kind of wallet, and calls to
  Stub or to the lenders' pool that the visitor's own wallet has signed. `lib/passkey-wallet.ts`
  decides, and `tests/unit/passkey-wallet.test.ts` tries to get past it.
- **A visitor who chooses it uses two of the day's places**, because the instant wallet
  is prepared as soon as somebody moves on the page.
- **"Try to break it" always uses the plain key.** Its attacks skip the usual checks,
  which the passkey route does not allow.

## The page "Who is stuck"

- **It is not every token on Stellar.** It covers issuers named in two published
  sources whose address we could confirm. BENJI and WisdomTree's funds are missing,
  because their sites refuse automated reads. The page lists what is missing.
- **VALTS is not counted.** It is a private credit fund, launched in October 2026, whose
  managers named Stellar as its first network. Neither of our two sources names it, and
  we found no token address published by the issuer, so we have not seen it on Stellar
  and do not know how many addresses hold it. docs/details.md mentions it as an example of
  the problem, not as demand for Stub.
- **It is one moment:** ledger 66171263, on 24 December 2026. It does not update.
- **An address is not a person.** Nobody knows how many of these holders want to sell.
- **"Locked" means the holder has no date to be paid back before the term ends.** The
  issuer of BB1 may repay early, once a year. Holders can still sell to each other
  away from Stellar, which we cannot see.
- **The page is not demand for Stub.** None of these issuers works with us.
- **Redemption terms were read by hand** in the issuers' documents, not by the script.

## The page "Real case"

- **No Stub sale happened.** Stub did not exist in 2017. The bid and the split on the
  page are the visitor's assumptions, and the page says so.
- **It is worked out with hindsight.** Nobody knew then what the fund would pay.
- **Stub makes no extra money.** What the seller gains, the buyer does not get, so a
  buyer may bid less than one who buys outright.
- **The first fund was not private credit** and is not on Stellar. It was chosen because
  its outside offer and every payout are published, and it has finished.
- **We found no closing date for the first offer.** Interest is counted from the date of
  the fund's letter, 28 September 2017.
- **The third fund's ending is not fully known.** Holders got a right to a possible later
  payment. We found no source that says whether anything was paid.
- Three funds are examples, not evidence of how often each ending happens.

## The page "Buy"

- **There is no real auction on it.** Our test seller takes any bid the page offers, so
  the price says nothing about what a real seller or buyer would agree to.
- **The visitor chooses what the fund pays.** In real life nobody can.
- **"After a year" is worked out, not waited for.** It uses the contract's formula.
- **The contract is open to anyone.** A stranger with test cash can outbid the visitor,
  or our test buyers on the Sell page. The outbid money comes back in full, and the page
  says what happened, but that visitor has to start again.
- **"Live in the contract" looks at the newest 100 sales** and shows up to 6. It cannot
  tell which are ours. All of them are test sales.

## The page "Market"

- **The people can be real, the money and the fund are not.** A visitor sells 100 shares of
  our test fund for test cash. Visitors who bid get 100 test TUSD, so no bid can be higher.
- **The seller decides when the test fund pays**, with a button on the sale's page. In real
  life a seller cannot. It is there so that two people can see a whole sale in minutes.
- **Two sales there are always ours**, and the page says which. Our server opens a new one when
  somebody opens the page and one is missing. Our test seller accepts any best bid as soon as
  the bidder asks, so its price says nothing about what a real seller would take.
- **We cannot tell who is behind a wallet.** One person can sell and bid in two browsers,
  and push the price up. A seller sees only addresses.
- **A seller is told about a new bid only while the page is open.** It reads the contract every
  8 seconds, puts the bid in the tab's title and, if asked, shows a message from the browser.
  There is no email.
- **The quarterly fund's limit is for each sale**, so that visitors do not use up each other's.
  A real fund has one limit for everybody, and may give each holder only part of what they ask
  for. That case is in `contracts/sale/src/test_other_fund.rs`.
- **It says it is open for the whole window**, also to a sale that has used its 40 shares. Until
  the window shuts, anyone could then stop that buyer's interest, though they cannot cash out
  more. On testnet that is a minute at most. A real fund should answer for each sale.
- **Its quarter lasts 90 seconds** and it pays 100%. Its rules can never be changed, not even by us.
- **The seller's wallet is in one browser.** If it is lost, nobody can accept. Bidders are not
  stuck: anyone can end the sale a day after bidding closes, and the best bidder then collects.
- **Any visitor can bid on a sale that is meant for somebody else**, including one from a
  test seller on the Buy page. That page then lists another.

## The page "Issuers"

- **It reads settings and names, not behaviour.** A contract with the right two functions can
  still pay nothing. Stub's admin has to approve each fund, and that is why.
- **Tokens issued as Stellar assets only.** A token that is only a contract is not looked up.
- **The number of accounts includes any with none left.** Our own count on "Who is stuck" leaves
  those out, so it can be lower.
- **None of the issuers named there works with us.**

## M7: the robot visitor

- **It is ours, not a customer.** `scripts/visit.ts` uses the live site in a real
  browser: it sells to bidders and to all three pools, buys, pays with USDC from Arc, waits out the
  quarterly fund, lends, and opens a pool for a fund of its own. It chooses what the fund
  behind the 70% pool pays: 100%, 80% and 60%. It asks the contract, not the page, whether it worked.
  It does not use the fingerprint wallet or a visitor's own wallet on Arc.
- **`npm run demo` asks our live site for the issuer's part.** A fund's issuer must approve each seller, and our
  server holds the test issuer's key. The money moves in the live contracts, and the demo reads the results from
  the ledger itself. If the site does not answer, the demo makes an issuer and contracts of its own. It needs
  Stellar's testnet in any case. `npm run judge` does not.
- **The kit (`kit/stub.ts`) is a file to copy, not a package on npm.** `npm run test:kit` runs its calls
  with test keys. It has not been tried with a wallet app, and nobody else has built with it yet.
- **It should run about every five hours on GitHub**, which often starts late or skips a turn. Its
  first scheduled turn, on 25 December, was skipped. GitHub is now asked every 20 minutes. It
  can miss a fault that lasts a few hours. A skipped turn leaves no line in the record.
- **The demo runs on GitHub too, about every six hours**, against the live site and the live contracts, and the
  same is true of it: a turn can be late or skipped. Its badge says when the last run was. Neither job runs on
  our computer, and neither has a key.
- **Faults stay in the record.** The robot does not try again, and `scripts/record.ts` shows every
  fault it has. The record is a branch of our own repository, so we could rewrite it. The
  transactions in it are on public test networks, where we could not.
- **Each turn spends 0.08 of our test USDC** and renews the live demo's records (`npm run keep`).

## M6: breaking it on purpose

**No way was found to take somebody else's money.** That is what we tried, not a proof, and
nobody outside has audited it. The contract was not changed: only tests were added.

- **`cargo mutants -f sale/src/lib.rs` changed 315 things in the sale contract**, one at a time. 15 did not
  compile. Without the slow random tests, 278 were noticed and 22 were not. Two of the 22
  change nothing (a debt of zero is written down; a surplus of zero is split). The other 20
  were gaps in the tests. Each now has a test, and all 20 are noticed.
- **That tool never deletes a line**, so `npm run breaks` does: every signature, every refusal,
  every record. It also sends money to the wrong
  person. Of 234 such breaks in all seven contracts, 231 are noticed. Two of the others can only matter
  once a lender's unit is worth ten million times what it cost. The last one sends a payment of
  zero, which is then refused. On the first run of an earlier list of 111, 20 were missed.
- **The worst gap:** the contract's own tests did not notice if "only the admin approves a
  fund" was deleted. The live test did. Now both do (`contracts/sale/src/test_edges.rs`).
- **Five years of silence** (`contracts/sale/src/test_age.rs`): records that Stellar has
  archived come back, no bid or debt is forgotten, and nothing is paid twice.

What this found that is still weak:

- **A seller can bid on their own sale from a second wallet**, to make an honest buyer pay
  more. If nobody does, they cancel and it costs them only network fees. Every open
  auction has this. The contract cannot know who owns a wallet. A buyer is safe only by
  bidding no more than the shares are worth to them.
- **The contract does not pay to keep its own records.** On testnet a record is archived
  after 7 days unless somebody pays for more. Nothing is lost, but the next person to
  need it pays to bring it back. Anyone can pay: `npm run keep` does it for the live demo,
  which on 25 December 2026 had 6 days left and now has 90. New sales are
  included when the robot (M7) runs it.

## M2: paying on accept, late bids, separate shares, passing on, exact money

**The demo runs the M2 contract**, at the addresses in `deployment.json`. What
follows was proven on testnet with separate test contracts built from the same code.

**A seller who disappears, proven with a real day of waiting.** Bidding closed on 24 December
2026 at 18:53 UTC. During the next 24 hours a stranger's cancel was refused. On 25 December
at 21:23 UTC a wallet that was neither the seller nor the bidder
[cancelled the sale](https://stellar.expert/explorer/testnet/tx/0657014c43404d675e46fd04ba40b756c2824995b92d2ea6e6e26c24bcb975a5),
and all 80 [went back to the bidder](https://stellar.expert/explorer/testnet/tx/260f10edc9916cf0219afc64a74557dc211af17e3ea759743bdb12f49cac595d).

What changed:

1. **Accept pays the seller directly.** One transaction instead of two. If their
   wallet cannot receive the money, it is kept as a credit, as before.
2. **Late bids (gap 5).** A bid in the last 5 minutes adds 5 minutes to the close,
   and to the seller's cash-out date. All extensions together stop at 30 minutes.
3. **The winner cannot walk away.** For 24 hours after bidding closes, counted
   from the extended close, only the seller can accept or cancel. After that
   anyone can cancel, so a bidder's money is never stuck for longer. An outside
   review showed why: a bidder offered 300 against an honest 80, cancelled one
   second after the close, and got all of it back.
4. **Each new bid must be at least 1% higher** than the best bid, rounded up.
5. **Each sale's shares are kept apart (gap 4).** `list` makes a small holding
   contract for that sale only (`contracts/holder`). Its code is fixed by hash when
   Stub is deployed; it has no admin and no upgrade, and only Stub can move what it
   holds. Its address comes from the seller and their own count of sales, so people
   listing together cannot clash. A freeze or clawback stops at that one sale.
   - **Before the sale:** if shares are frozen or missing, nobody can bid and the
     seller cannot accept. If any are missing, anyone may cancel at once, and the
     bidder takes their money back without waiting 24 hours.
   - **After the sale: the buyer bears a clawback and the seller keeps the cash.**
     What is left pays the buyer first; a stub comes only after that. If the issuer
     gives the shares back, they count again.
   - **Interest keeps running while shares are frozen**, even if the fund is open.
     `mark_payable` is refused, and interest that was stopped can be restarted.
6. **The claim and the stub can be passed on (gap 7).** The owner offers it to one
   wallet, and that wallet takes it. Both must sign. The receiver signs the fewest
   shares and the amount owed that they agree to, so an emptied claim is refused.
   Both wallets must be approved for the shares and the cash at that moment. Only
   the new owner can cash out; money already credited stays with the old one.
7. **Exact money (gap 9).** 800 random sequences of 300 steps, by five people over
   up to six sales at once, with frozen wallets, frozen and clawed-back shares,
   claims and stubs changing hands, wrong signers, partial payouts and changing fund
   rates. After every step each balance is compared, to the last unit, with a
   ledger kept by the test. At the end the contracts hold nothing. To check the
   tests themselves, 42 bugs were planted in the final code, one at a time. All 42
   were caught, 38 of them by the random tests alone. The other 4 were caught only
   by a test written for them: a sale listed before the issuer approved its cash, a
   freeze of the holding contract's cash, an offer to Stub itself, and a holding
   contract that obeys anyone.

Every attack tried (`test_attack.rs`, `test_holder.rs` and `test_pass.rs` in
`contracts/sale/src`; **T** = also refused or
shown on testnet by `npm run test:live`):

| Who | Tried | Result |
|---|---|---|
| Seller | Accept twice, or cancel after accepting | Refused (T: accept twice) |
| Seller | Accept, then withdraw the same money again | Gets nothing more |
| Seller | Make their own wallet unable to receive, to stall the buyer | Sale and payout go on (T) |
| Seller | Cash out at the old date after an extension | Refused |
| Seller | List with dates in the past, or endless | Refused (T) |
| Buyer | Bid after the extended close | Refused (T) |
| Buyer | Extend with a bid that is too low | Refused, close does not move (T) |
| Buyer | Two wallets extend the auction for ever | Stops at 30 minutes (T) |
| Buyer | Outbid themselves to gain a credit | Gets back exactly what they put in |
| Buyer | Win with a huge bid, then cancel after the close | Refused for 24 hours, even with their own signature (T) |
| Buyer | Wait for 24 hours after the first close, not the extended one | Refused |
| Buyer | Raise by one unit less than 1% | Refused (T) |
| Seller | Disappear with a bid waiting | Anyone can cancel after 24 hours; the bid goes back |
| Buyer | Save the bid for the hard 30-minute limit | **Works. Open, see below** |
| Issuer | Freeze the seller before accept | Money kept as a credit (T) |
| Issuer | Freeze the seller between signing and the ledger | Refused, nothing moves; the next try works (T) |
| Issuer | Freeze the contract's cash | Debts still recorded, paid once unfrozen |
| Issuer | Freeze one sale's shares before, after, or between payouts | That sale waits; no other changes (T) |
| Issuer | Claw back some or all of one sale's shares, at the same three moments | The buyer of that sale loses; no other changes (T) |
| Issuer | Freeze Stub's own address for the shares | Stops nothing: it holds none (T) |
| Issuer | Move shares out of a holding contract by calling it | Refused (T) |
| Issuer | Help the seller: claw the shares back after the sale and return them to the seller | **Works. See below** |
| Seller | List before the issuer approves the holding contract | Refused (T) |
| Seller | Take a stub before the buyer after a clawback | Refused |
| Owner | Cash out, then pass on the empty claim | Refused: fewer shares than agreed (T) |
| Owner | Cash out after passing it on | Refused (T) |
| Owner | Pass it on to escape a freeze, even if offered before it | Refused (T) |
| Owner | Pass it to themselves, Stub, the holding contract or the fund | Refused (T: themselves, Stub) |
| Owner | Pass it to the other side of the same sale | Allowed; the sums stay the same |
| Receiver | Take it while frozen or not approved | Refused (T) |
| Receiver | Take it while the sale's shares are frozen | Refused (T) |
| Stranger | Offer, or take, what is not theirs | Refused (T: offer) |
| Stranger | Move shares out of a holding contract | Refused, by its functions and by the token (T) |
| Stranger | Accept, bid, cancel or cash out for somebody else | Refused (T: accept, cancel) |
| Stranger | Withdraw for somebody else | Allowed; the money goes to its owner |
| Stranger | Send money straight to the contract | **Works, and is stuck for ever.** Changes nobody's payout |

Still weak:

- **The buyer has to trust the issuer.** An issuer can take the shares back after
  the sale, and could even hand them to the seller, who then has both the cash and
  the shares. Stub cannot prevent this for an asset with clawback. It can only say
  so before anyone bids, and it does.
- **Cash is still shared.** All bids and credits are in Stub's one cash balance. If
  the cash's issuer froze Stub, every sale would wait: no bids, no payouts, no
  withdrawals. If that cash could be clawed back, everyone would be short. Real USDC
  on Stellar can be frozen but not clawed back (checked on 24 December 2026).
- **The issuer must approve every sale.** One approval for the shares and, if the
  cash is regulated as well, one for the cash. A real issuer may be slow, or refuse.
- **A long freeze costs the seller, not only the buyer.** Interest keeps running, so
  the stub shrinks. If interest had been stopped, it restarts only when somebody
  calls `mark_closed`; our server checks, but not constantly.
- **A sale whose shares are all gone never closes.** It stays "sold" with nothing to
  pay, in case the issuer gives the shares back.
- **An offer has no end date.** It stands until it is taken, replaced or withdrawn.
- **On the page, only the stub can be passed on in practice**, because the claims
  belong to our own test buyers. The contract handles both, and both are tested.
- **One live proof failed on its first run: `review2`.** In the final run its check
  that interest cannot be restarted while the fund is open got a refusal for the
  wrong reason: the test had not listed all the data the call reads. The contract was
  not changed. After the test was corrected the refusal was the right one, but that
  was a second run, so it is not counted as a pass. An outside reviewer then ran the
  corrected test unchanged, on a separate deployment with the same contract hashes,
  and all of it passed
  ([the refusal](https://stellar.expert/explorer/testnet/tx/dbf8516837cc41d92ff57c9bed4408bf82b11f54761a127e87fbf16e5388198f)).
- **A seller can hold the winning bid for up to 24 hours after the close** and
  then refuse it. That is the price of the winner not being able to walk away.
  After 24 hours the winner can cancel too, so a seller should accept in time.
- **The last second still counts at the hard limit.** Any auction with a fixed end
  has this. Getting there takes six late bids, each at least 1% higher.
- **1% of a tiny bid is one unit.** The rule rounds up, so a raise is never
  nothing, but it only costs something on real amounts.
- **Two bids in the same moment.** The second is refused, even if higher, and has
  to be sent again. A late first bid adds five minutes, which leaves time for it.
- **Paying a wallet that is approved but at its own limit.** Testnet's simulation
  allows too few written bytes when a payment is tried and fails, so an ordinary
  accept is refused. Nothing is lost: raise the limit, or send with more resources
  (done on testnet). Frozen wallets, and wallets without the asset, work normally.
  The first version failed for those too; unit tests missed it, testnet did not.

## Checking the live contract against the source

- **The first live sale contract (M1) was built on a Mac, not Linux.** Its hash was
  `ed076913…`; the same source gave `28e99f3b…` in CI. Both held the same 62
  functions, but the Rust compiler for x86_64 Linux stores five of them in another
  order. macOS and ARM Linux agree with each other. We found where the files
  differ, not why that compiler chooses another order.
- **Since M2**, the demo uses only the files CI builds on Linux, and
  `npm run check:live` compares the live contracts with `contracts/linux.sha256`.
  It passed on 24 December 2026 for the sale contract, the holding contract code it
  uses, the test fund and the fake fund.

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
- **On the first contract (M1), accepting did not move the cash by itself.** It
  reached the seller with `withdraw`, a second transaction. Fixed in M2.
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
- **On the first contract (M1), `cancel` after close was open to anyone**, including
  the winner, so a third party could close a sale the seller meant to accept late.
  Fixed in M2 with the seller's 24 hours.
- **Shared desk cash pool (test stand-in).** The test fund desk sets the *rate*
  per sale but pays from one cash pool. Paying strictly from each sale's own
  money is not built. On testnet the desk is funded generously.
- **Issuer transactions at once.** Two transactions sent from the issuer account
  at the same time clash on its sequence number. The live test sends them one at
  a time. The server never sends from the issuer account: a per-visitor account
  sends, and the issuer only signs its part.
- **`rate_bps` is capped** at `MAX_RATE_BPS` so accretion cannot overflow on
  absurd input; an extreme-but-legal rate is still allowed.

Still open, by milestone (build-plan §4):

- Cash kept apart per sale. Not planned: see "Cash is still shared" above.

## After M0 (setup)

The M0 contract was the proven core written fresh, with gaps 1, 2 and 6 left
open on purpose so the fixes could be shown landing against failing tests.
