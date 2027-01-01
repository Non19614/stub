# For an agent or a judge who wants to run this

Everything is on Stellar testnet. Nothing here needs a real key or real money.

| To | Run | Time |
|---|---|---|
| **Check what the README claims, with no network** | `npm ci && npm run judge` | 10 seconds |
| Check the same on testnet too | `npm run judge -- --live` | 15 seconds |
| Use the live site | https://stub-puce.vercel.app/now, press one button | 15 seconds |
| Open a pool for a fund of your own | https://stub-puce.vercel.app/issuers, name it and press once | 30 seconds |
| See the whole story on testnet, then the site | `npm ci && npm run demo`, then open http://localhost:3000 | about 40 seconds |
| Run your own copy, with contracts of its own | `npm run demo:own`, then open http://localhost:3000 | about 5 minutes |
| Sell from an app that is not Stub | `npm run example`, then open http://localhost:4000 | 30 seconds |
| Test the kit's four calls on testnet | `npm run test:kit` | 1 minute |
| Check that the live contracts are this source | `npm run check:live` | 10 seconds |
| Test the app | `npm run typecheck && npm run lint && npm run test:unit` | 1 minute |
| Test the contracts (Rust, Stellar CLI 30.1.0) | `npm run contracts:test` | some minutes the first time |
| Visit the live site as a robot (Chrome) | `npm run visit` | about 10 minutes |

`npm run demo` needs no key. It uses the live contracts, asks the live site for the steps of the
test issuer, and exits with an error if one of its 9 checks fails. If the live site does not answer,
it goes on by itself with an issuer and contracts of its own. To see that:
`npm run demo -- http://localhost:9 --no-site`, about five minutes, and one minute the second time. For the story without the site:
`npm run demo -- --no-site`.

`npm run demo:own` writes a throwaway key to `.env` and your own addresses to `deployment.json`.
Bring the live ones back with `git checkout deployment.json`.

## Where things are

- `evidence/`: what `npm run judge` reads. `contracts/` holds the files GitHub built, `story.json` a whole run of the
  demo (`npm run demo -- --no-site --record evidence/story.json` makes a new one), and `visits.json` the robot's record
  up to 31 December. The newest is on the branch `proof`.
- `kit/stub.ts`: Stub for another app, in one file. `kit/example` uses it.
- `contracts/sale`: Stub. The auction, the wait and the split. `do_settle` divides the money.
- `contracts/holder`: holds the shares of one sale, and nothing else.
- `contracts/discount`: the pool behind the main button. `sell_now` pays 70% of what the fund says a
  share is worth. Its cash waits in Blend.
- `lib/funds.ts`: 23 real funds and the sums on them. `docs/measure/ten-funds.md` and `guarantee.md` are the rules.
- `lib/own.ts`, `lib/own-server.ts`, `app/fund`: a fund that a visitor opens, with those same contracts.
- `contracts/pool`: the same for a fund with a fixed price. It pays 96%.
- `contracts/fund`, `contracts/quarterly`, `contracts/stated`: test funds, ours.
- `app/`: the pages. `lib/`: everything they share. `lib/server.ts` is the only code with a key.
- `LIMITS.md`: what is weak or missing. Please read it before you trust anything.
- `SECURITY.md`: who has to be trusted for what.

## Rules for changes

- `contracts/linux.sha256` holds the hash of every live contract. A change to a contract's
  source changes its hash, and CI fails until the file says so.
- Every claim in the README has a command, a transaction or a link behind it.
- Testnet only. Never put a key in the repository, the browser or a log.
