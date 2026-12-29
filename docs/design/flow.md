# Flow

The visitor is the **seller**. Our two **test buyers** bid. The visitor signs list, accept and withdraw with a test wallet made in their browser. The server signs only for the issuer, the test fund and the test buyers. "Testnet" and "Test money only" (on the homepage: "On Stellar testnet, with test money") stand above every title at every size.

## 0. Home (`/`)

- Title: **Stuck in a fund?** / **Get cash today.** Line: Sell your locked shares now, and keep a share of what the fund pays later.
- Sees, in order: the problem with its number and source, one real sale in four cards, the other sides of the deal, the attacks, and three doors: I hold locked shares, I can wait, I issue a fund token.
- Main action: **Sell 100 test shares**, which opens `/sell`. It is one press away on every page, in the menu.
- The four cards show sale 84 and say whose the buyers and the fund are.

## 1. Sell (`/sell`)

- Title: **Sell your shares.** / **Keep the stub.** Line: Cash today, and a share of what the fund pays later.
- Sees: the ticket (80.00 TUSD cash now, +10.00 TUSD stub, lighter, only if the fund pays 100%), the line **"Two test buyers will bid. Both are ours, and so is the test fund."**, then Waited against Sold with Stub at 100, 85, 70 and 38%, with "If the fund pays more than 80%, waiting gets you more."
- Lower half: how it works in 3 steps, with the bidding rules.
- Main action: **Sell 100 test shares**
- Next: the wallet is made, gets test shares, and signs the listing. Four steps are ticked off one by one: "You got 100 test shares", "You locked your 100 shares", "Test buyer 1 bid 75.00", "Test buyer 2 bid 80.00".

## 2. Offers (same page, the ticket changes in place)

- Title: **Both test buyers have bid.** Line: Your shares stay locked until the fund pays.
- Sees: test buyer 1 at 75.00, test buyer 2 at 80.00. The interest rate and the seller's cash-out date are on the sale page.
- Main action: **Accept 80.00 TUSD**
- Bidding rules, shown under "How it works" and on an open sale's page: each new bid must be at least 1% higher; for 24 hours after bidding closes only the seller can accept or cancel, then anyone can cancel; if the issuer takes the shares back after a sale the buyer bears the loss, and before a sale the bidder can leave at once.
- Next: the visitor's wallet signs accept, and 80.00 lands in the same transaction. The ticket tears and the stub stays.

## 3. Stub

- Title: **The cash is yours. So is the stub.** Line: The fund has not paid yet.
- Main action: **Fund pays 100%** (labelled: test fund, pressed by you for the demo)
- Next: the server opens the test fund for this sale only, and test buyer 2 cashes out, because only the buyer can at this point.

## 4. Paid

- Title: **The fund paid. So did your stub.** The stub turns solid blue and shows the real amount from the contract: 9.99, with "A few seconds of interest went to the buyer."
- Main action: **Collect** it. The visitor signs withdraw.
- Then: **You ended with 89.99 TUSD.** The ticket stays, with the transactions folded into one line, and **What if it pays less?** with 85%, 70% and 38%. Each starts a new sale. At 70% and 38% it says plainly: "Your stub pays nothing this time" and "You keep the 80.00 TUSD you already have."

## 5. Sale page (`/sale/[id]`), for either side

- Sees: who is owed what, read live from the contract's `owed`, never worked out in the page after a payout.
- Both sides see the date from which the seller may cash out.
- **When the fund has shut but interest is still stopped** (`payable` is true and `fund_open` is false), the buyer sees: "The fund has shut. Your interest is still stopped." Main action: **Restart interest** (`mark_closed`, anyone may press it). A server check also calls `mark_closed` when a fund shuts; the button stays, so nobody has to rely on our server.
- When the fund is open and interest still runs, the seller sees: "The fund is open. Interest is still running." Main action: **Stop interest** (`mark_payable`).
- The seller of the sale can also open and shut our test fund here, to see both notices.
- Cashing out shows the amount expected and sends it as `min_received`.

## Sale page with the second contract

- Open sale: "Before you bid" comes first, with who bears a clawback.
- Frozen or missing shares: a red notice that says what it means for whom.
- Owner of the stub: "Pass on the stub", an address field and "Offer it", then "Take the offer back".
- Receiver: "You are offered the stub", with the live amount the buyer is owed and the shares still there above the button. The numbers refresh every 8 seconds, and the contract refuses if they get worse before the signature arrives.
- Anyone with money waiting: "Collect".

## 6. Try to break it (`/break`)

- Title: **Try to take money that is not yours.**
- Four actions: list a fake fund, grab a later payment, take the shares back early, cash out too soon.
- Next: a green "Attack stopped. No money moved." with the reason in plain words and a link to the failed transaction. It was a red "Refused" first, which read like a fault of the site.

## 7. Who is stuck (`/stuck`)

Sees: the two bonds that are locked until 2029, how many addresses hold each, and how much money is waiting to buy.
Main action: **Try a test sale**, back to `/`.
Below, folded: tokens with no published date, funds that take orders every business day, how we counted, and what we could not count.
Every number comes from `public/measure/stuck.json`; `tests/unit/stuck-page.test.ts` fails if one has no source.

## 8. Real case (`/real-case`)

Sees: one real fund that has finished, with what people got who waited and who sold outright.
Main action: set an assumed bid and split, and see the third ending on the ticket.
Below: who got each payment, why Stub makes no extra money, and two funds that have not gone so well.
Every amount comes from `lib/cases.ts` with its filing; `tests/unit/replay.test.ts` checks the sums against the contract's order of payment.

## 9. Buy (`/buy`)

Sees: what they pay, what they are paid first, and what they make or lose if the fund pays 100, 85, 70 or 38%, now or a year late, or never.
Main action: **Bid**. The visitor's wallet signs the bid. Our test seller lists the shares before it and accepts after it.
Next: they see what they are owed, live, and choose what the test fund pays. Their wallet signs the cash-out and collects.
Below: three ways to lose, and the sales that are live in the contract now.
Each visitor has their own test seller, so visitors never wait for each other. `tests/live/buy.ts` walks it on testnet.

## A fingerprint or face instead of the instant start

On Sell and Buy, a second button beside the main one. It is shown only if the device can check a fingerprint, a face or a PIN.
It makes a smart wallet that only the visitor's device can sign for. Our server sends everything and pays every fee; the wallet holds no XLM.
Phones show the prompt only just after a press, so when a step needs it later, the page says "Your turn" with one button.
The main button stays the instant start: nobody needs a passkey to finish. `tests/live/passkey.ts` walks both pages with it.

## A bid from another chain (on `/buy`)

The pay card opens with **Pay with** and three choices, all in view: **Test cash**, **USDC** from Arc, and **MetaMask**. The amount, the text and the one main button follow the choice. Without a USDC fund only test cash is left, and the choices are hidden.
It was first a section under the cards, half of it folded away. The builder could not find it on the live site, so it moved.
The same screens as the usual purchase, in USDC, with two more steps: the USDC leaves Arc, and Circle's bridge delivers it to the visitor's wallet. Each has its own link, one on Arc's explorer.
`npm run usdc` sets it up. `tests/live/arc.ts` walks it.

With **MetaMask**, the visitor's own wallet joins Arc's test network, lets the bridge take one bid's worth, and sends it. If they leave halfway, the next visit starts on this choice and offers **Finish my bid**. `tests/live/own-wallet.ts` walks it, with a "no" at each question.

No dead ends: an error also offers **Choose another way to pay**, and a purchase that waits for the fund offers **Make another bid**.

## The pages together

Sell shows the way to "Who is stuck" and "Real case" from the problem it opens with, and to "Buy" once a sale has ended.

## States

| State | What shows |
|---|---|
| Loading | The step in words ("Locking your shares") and a grey block the size of the coming number, so nothing jumps |
| Empty | Sale page with no such sale: "There is no such sale." and a link to start |
| Error | What happened and one retry button. A retry first reads the sale, so a step is never done twice |
| Refused | Red, the contract's reason in plain words, the transaction link |
| Success | The new amount, and the transaction link |
| Limit reached | "Your network has used its new test wallets for today. Please come back tomorrow." |

## The 60 seconds

Four presses: Sell, Accept, Fund pays, Collect. Behind them are 10 testnet transactions for a new visitor (`npx tsx tests/live/count.ts`): the wallet, the issuer's two approvals, the listing, two bids, accept, the fund opening, the buyer's cash-out and Collect. The page links 9 of them; the issuer's approval for the test cash is not shown. The approvals run while the wallet is made; the rest must run in order. To save time the test wallet is prepared once the visitor starts moving on the page, and the fund step and the buyer's cash-out share one press. If a measured run takes over 60 seconds, that is a failed pass condition and will be reported as one.

Measured with `npm run test:time` (page on a laptop, real testnet, each button pressed the moment it is ready, so no reading time):

| When | Seconds |
|---|---|
| 24 December 2026, plain page | 45.7, 44.5, 53.4, 43.9, 50.2 |
| 24 December 2026, final design with signed requests | 49.2, 53.1, 50.2, 48.0, 57.9 |

The slowest run is 2.1 seconds under the limit. Its extra time was in opening the test fund (8.2 s) and the last withdrawal (8.2 s), which usually take 4 to 6.
