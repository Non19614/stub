# Provenance

Everything here was written for this project. No code was copied or adapted
from any other hackathon entry or third-party project. The only
earlier work is our own throwaway proof, made before this repository and not
included in it. The contracts in `contracts/` were written fresh, not copied from
it.

## Design

The look starts from Saro by Viyako Design, a free template on the Framer Marketplace
(https://www.framer.com/marketplace/templates/saro/). It was measured and rebuilt in our own
code. None of its code, pictures, icons or words are here: see `docs/design/system.md`.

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
| `next` | 16.5.3 | The web app and its server functions | https://www.npmjs.com/package/next |
| `react`, `react-dom` | 19.3.1 | The web app | https://www.npmjs.com/package/react |
| `@types/react`, `@types/react-dom` | 19.3.4, 19.3.0 | React type definitions | https://www.npmjs.com/package/@types/react |
| `playwright-core` | 1.66.1 | Drive a real browser for the timing and screenshot scripts | https://www.npmjs.com/package/playwright-core |
| `smart-account-kit` | 0.11.1 | The fingerprint wallet, on OpenZeppelin's smart account contract | https://www.npmjs.com/package/smart-account-kit |
| `viem` | 2.58.15 | Talk to Arc and to a visitor's own wallet there | https://www.npmjs.com/package/viem |
| `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks` | 9.39.5, 8.79.0, 7.1.1 | Find mistakes in the TypeScript | https://eslint.org |
| `axe-core` | 4.14.1 | Find accessibility mistakes on the live pages | https://github.com/dequelabs/axe-core |
| `cargo-mutants`, `cargo-nextest` | not in the app | Break the contracts on purpose (`LIMITS.md`, M6) | https://crates.io/crates/cargo-mutants, https://crates.io/crates/cargo-nextest |
| Blend v2 lending pool, compiled | code `a41fc53d…1350e` | Only in the pool's tests: `contracts/pool/testdata/blend.json` is Blend's live contract and its public numbers, copied from testnet by `scripts/blend-copy.ts`. It is not part of the app or of our contracts, and keeps its own licence, MIT: `BLEND-LICENSE` beside it | https://github.com/blend-capital/blend-contracts-v2 |
| `server-only` | 0.0.1 | Build error if server code is imported by the browser | https://www.npmjs.com/package/server-only |
| Inter Tight | downloaded by `next/font` at build time | Font, SIL Open Font License 1.1 | https://fonts.google.com/specimen/Inter+Tight |

TypeScript tooling is pinned to the stable 5.x line (not the brand-new 7.x /
Node-26 types) for compatibility with the Next.js app that M1's page uses.

The pitch video is made from captures of the live site. Its voice is made by a
computer: the open Kokoro model (https://github.com/thewh1teagle/kokoro-onnx), voice "Heart".

## Services

| Service | Use | Cost |
|---|---|---|
| Stellar **testnet** Soroban RPC | Deploy and call contracts | free, no real money |
| Blend's lending pool on **testnet** | Where the lenders' pool keeps its cash; test USDC is borrowed there | free, testnet only |
| Friendbot | Create and fund testnet accounts | free, testnet only |
| Circle CCTP and its sandbox attestation service | Move test USDC from Arc to Stellar | free, testnet only |
| Arc **testnet** RPC, Circle's faucet | Test USDC and its transactions | free, testnet only |
| Stellar mainnet history archive, Horizon and RPC | Read only, for the count in `scripts/stuck.ts` | free |
| Vercel, GitHub Actions | Host the site; build, test and run the robot | free plan |

Nothing proprietary, nothing from another entrant. The code was written with AI
assistants (Claude and Claude Code), directed and tested by the builder.
