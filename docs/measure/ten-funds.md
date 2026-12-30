# Was 70% a fair price? The rule

Written 30 December 2026, before any fund below was looked up for this test.

**A fund counts if all of these are true.** It is a US real-estate fund that sold shares to the
public but was not listed on an exchange (a "non-traded REIT" or program). It adopted a plan to sell
everything and pay holders back, between 2009 and 2022. That has ended: the last payment was made, or
the rest went into a liquidating trust whose payments are published. The fund itself had stated an
estimated value per share before the plan was approved. All of it is in its SEC filings.

**What is compared.** The last value per share the fund stated before holders voted on the plan,
against every liquidating payment per share after that vote. Ordinary dividends paid before are left
out. If the fund gave only a range for its value, the middle is used.

**How funds are found.** By name, from what searches for "plan of liquidation" and "non-traded REIT"
bring up. Every fund that fits is kept, whatever it paid. A fund that fits but whose numbers cannot be
found is listed as not counted, with the reason.

**What would count against the 70%.** If the lenders lose, before interest, on more than one fund in
four, or if all sales together lose money, the 70% is too high and this page says so.

---

*Added on 30 December 2026, after the first search. Nothing above is edited.*

**The window was widened to 2009 to 2024.** The search also brought up two funds whose plans were
approved in 2023: KBS Growth & Income REIT and Strategic Realty Trust. Both paid holders almost
nothing. Leaving them out would have made the 70% look better than it is, so they are in. Both counts
are on the page: 8 funds as first written, and all 10.

**The result: 70% failed.** Over all 10 funds the lenders lose on 3, more than one in four, and lose
6.9% of what they paid in total. Over the 8 funds of the first window they lose on 1 and make 13.1%.

**Not counted.** Inland Residential Properties Trust fits, but I did not find the value it stated before
the vote. BRIX REIT was still paying. CNL Lifestyle Properties and Rodin Income Trust came up and were
not looked into. New York REIT was listed on an exchange, so it does not fit.

**What this cannot show.** Ten funds are few, and I did not find every fund that fits. All of them own
buildings, not loans. Hines REIT may have stated a later value that I did not find: its figure is from
September 2015, and holders voted in November 2016. Each sale is assumed on the day of the stated value,
at the same size, and before interest. No such sale happened.

The figures and their filings are in [`lib/funds.ts`](../../lib/funds.ts). `npm run test:unit` checks the sums.

---

*Added on 30 December 2026, after the second test. Nothing above is edited.*

**BRIX REIT had finished.** The line above says that it was still paying. That was wrong: it made its last payment in
April 2022 ([filing](https://www.sec.gov/Archives/edgar/data/1723028/000172302822000003/brixreit-2022328x1ufinalli.htm)).
It is counted in [the second test](guarantee.md), as are CNL Lifestyle Properties, Rodin Income Trust and Inland
Residential Properties Trust, whose stated value has been found.
