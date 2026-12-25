# Design system (direction A, Ticket)

Every value is in [`tokens.css`](tokens.css). Components use the tokens and never a raw value.

- **Colour.** One accent, blue, for the main action, links and focus. Pale blue means "stub" and nothing else. Red is only for danger and errors. Green is only for an attack that was stopped. Gains are not green: a plus sign and the word do that work.
- **Fonts.** Archivo for words, slightly wide for titles. Spline Sans Mono for every number, and only numbers. Both are under the SIL Open Font License; they are downloaded when the site is built and served from it. The font files are not in this repository.
- **Sizes.** Title 56 px (38 on a phone). Amounts are the biggest thing on the page: 72 (58 on a tablet, 60 on a phone), section 24, text 16, label 15. Nothing smaller than 15.
- **Spacing.** Steps of 4: 4, 8, 12, 16, 24, 32, 48, 64. Content is 1120 px wide at most.
- **Corners.** 14 for the ticket, 8 for buttons and inputs. Shadow only on the ticket.
- **Motion.** One moment: the ticket tears when the sale is accepted (400 ms), because that is what happened. Other changes take 150 ms. With reduced motion, neither moves.

| Component | Rule |
|---|---|
| Main button | One per screen. 52 px high, accent, white text. Says what happens: "Accept 80.00" |
| Second button | 52 px, white, accent border and text |
| Ticket | White part is cash now; pale blue part after the row of holes is the stub. On a phone the stub goes below |
| Stub | Pale blue with a thin number while it is only possible. Solid blue with a bold number once paid. Grey when it pays nothing. Always said in words too |
| Steps | While waiting, the steps take the place of the button: a ring to do, a turning ring now, a tick when done, a red dot if it failed |
| Transactions | One line with the count. Opens to the full list with links |
| Table | Thin lines, no boxes, numbers right-aligned. No sideways scroll at 390 px |
| Input | 52 px, visible label above, `--field-line` border, error in red below |
| Tag | Plain text, "Test buyer", "Test fund". Never colour alone |
| Notice | Red background and text when money is being lost or something went wrong. Green when an attack was stopped |
| Focus | 3 px accent outline with a 2 px gap |

**Numbers.** Two decimals on screen, rounded down so the page never promises more than the contract pays. The exact figure is in the transaction. The unit, TUSD, is written once per block.

## Contrast, measured (WCAG AA needs 4.5 for text, 3 for borders of inputs)

| Pair | Ratio |
|---|---|
| Ink on page / on stub | 14.47 / 13.03 |
| Muted on page / white / stub | 5.65 / 6.36 / 5.09 |
| White on accent / pressed accent | 6.63 / 9.19 |
| Accent on page | 5.89 |
| Red on white / red background | 6.57 / 5.75 |
| Input border on white | 3.75 |
