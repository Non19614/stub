# Design system

The look starts from **Saro** by Viyako Design, a free template on the Framer Marketplace: https://www.framer.com/marketplace/templates/saro/. Free templates may be used and changed inside your own project (https://www.framer.com/legal/community-terms, read on 29 December 2026). They may not be shared as a template by themselves.

I measured the live page at 1200, 810 and 390 px and wrote our own code. No code, photo, logo, icon or text of the template is in this repository.

Every shared value is in [`tokens.css`](tokens.css). The homepage has its own file, `app/home.css`; the floating menu is in `app/bar.css`.

| | Saro | Stub |
|---|---|---|
| Page | white, with a #f0f0f0 glow at the top | same |
| Ink | #141414 | same |
| Accent | #0066ff | same on the homepage, #0061f2 for small text and buttons |
| Cards | #f7f7f7, corners 24 and 32 px, white sheets inside | same |
| Titles | 88 / 56 / 28 px, weight 600, spacing −4% | same; 64 px on the inside pages |
| Phone titles | 42 and 34 px | same |
| Text | 20 px lead, 16 px text, 14 px notes | same |
| Buttons | round, black, 47 px high | same, 48 px |
| Menu | floating, round, 56 px | same |
| Font | Switzer | Inter Tight, SIL Open Font License, served from here |
| Hanging from strings | app icons | tickets with amounts of real testnet sales (84 and 143) |

Changed on purpose: no photos, no customer logos, no reviews, and three colours besides black instead of seven. Pale blue means "stub, not paid yet". Solid blue means "yours". Lime is only for "accepted" and "paid to your stub". Red is only for errors and money being lost. Green is only for an attack that was stopped.

## Movement

Each one shows something the product does, and plays once.

| Where | What it shows |
|---|---|
| Top of the homepage | Tickets drop onto their strings |
| The problem | The part that was paid fills up |
| One sale | Bids arrive, the cash counts up, the stub tears off |
| Quarterly fund | One quarter after the other is paid |
| Attacks | Each one is refused |
| Sell | The ticket tears when the cash is yours. The stub lands when it is paid |

With "reduce motion" set, nothing moves and nothing is hidden. Without JavaScript the homepage is complete.

## Waiting

A step on a blockchain takes seconds. While one runs, the page says which step it is, of how many, and for how long, with a bar that keeps moving. The finished steps stay in view with a tick.

## Contrast, measured (WCAG AA needs 4.5 for text)

| Pair | Ratio |
|---|---|
| Ink on white | 18.42 |
| Muted on white | 5.74 |
| Muted on card | 5.36 |
| Muted on the glow | 5.04 |
| Homepage muted on card | 4.97 |
| White on accent | 5.26 |
| White on homepage blue | 4.83 |
| Accent on card | 4.91 |
| Possible stub on pale blue | 5.65 |
| Muted on pale blue | 4.63 |
| Ink on lime | 15.68 |
| Red on red background | 5.75 |
| Green on green background | 6.64 |
