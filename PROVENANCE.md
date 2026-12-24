# Provenance

Everything here was written for this project. No code was copied or adapted
from any other hackathon entry or third-party project. The only prior art used
is this repo's own `spike/` (a throwaway proof) — the contracts in `contracts/`
were written fresh, not copied from it.

## Dependencies (all official or published libraries, added normally)

| What | Version | Why | Source |
|---|---|---|---|
| Rust toolchain | 1.100.1 (pinned in `contracts/rust-toolchain.toml`) | Build the contracts | https://www.rust-lang.org |
| `soroban-sdk` | 30.1.0 | Soroban smart-contract SDK | https://crates.io/crates/soroban-sdk |
| Stellar CLI (`stellar`) | 30.1.0 | Build (`stellar contract build`), deploy, verify | https://github.com/stellar/stellar-cli |
| `wasm32v1-none` target | rustup | Compile contracts to Wasm | https://www.rust-lang.org |
| `@stellar/stellar-sdk` (JS) | 17.5.0 | Live testnet tests and the web app | https://www.npmjs.com/package/@stellar/stellar-sdk |
| Node.js | 20.20.2 | Run the app, scripts and live tests | https://nodejs.org |
| TypeScript | 5.9.3 | Strict-mode app, scripts and live tests | https://www.typescriptlang.org |
| `tsx` | 4.23.16 | Run TypeScript directly (no plain JS) | https://www.npmjs.com/package/tsx |
| `@types/node` | 20.19.43 | Node type definitions (matches Node 20) | https://www.npmjs.com/package/@types/node |
| `next` (planned for the page, not installed yet) | 16.5.3 | The web app and its server functions | https://www.npmjs.com/package/next |
| `react`, `react-dom` (planned for the page, not installed yet) | 19.3.1 | The web app | https://www.npmjs.com/package/react |
| `@types/react`, `@types/react-dom` (planned for the page, not installed yet) | 19.3.4, 19.3.0 | React type definitions | https://www.npmjs.com/package/@types/react |
| `server-only` (planned for the page, not installed yet) | 0.0.1 | Build error if server code is imported by the browser | https://www.npmjs.com/package/server-only |

TypeScript tooling is pinned to the stable 5.x line (not the brand-new 7.x /
Node-26 types) for compatibility with the Next.js app that M1's page uses.

## Services

| Service | Use | Cost |
|---|---|---|
| Stellar **testnet** Soroban RPC | Deploy and call contracts | free, no real money |
| Friendbot | Create and fund testnet accounts | free, testnet only |

New dependencies will be added to this table as milestones need them (e.g.
Circle CCTP in M5). Nothing proprietary, nothing from another entrant.
