# Sell locked shares from your own app

One file, [`stub.ts`](stub.ts). Copy it, and install `@stellar/stellar-sdk`. It talks to the live contracts on Stellar testnet, so there is no key and no sign-up.

```ts
import { PAYS_70, UNIT, connect } from "./stub";

const stub = connect(PAYS_70);          // or PAYS_60, or your own pool
const shares = 10n * UNIT;

const cash = await stub.price(shares, you);
const sold = await stub.sell({ seller: you, shares, atLeast: cash, sign });
// later, when the fund pays:
await stub.collect({ sale: sold.sale, from: you, sign });
```

| Call | What it does |
|---|---|
| `price(shares, you)` | The cash that the pool pays for them now |
| `sell({ seller, shares, atLeast, sign })` | Locks the shares and pays the seller, in one transaction. Less than `atLeast`, and nothing happens |
| `collect({ sale, from, sign })` | When the fund pays: the lenders are repaid, then the stub's owner is paid. Anyone can send it |
| `lend({ lender, cash, sign })` | Puts cash in the pool, at least 1 USDC |

`sign` gets a transaction as XDR and returns it signed. The kit never sees a key.

**Before `sell`:** if the shares are regulated, their issuer has to approve the contract that will hold them, like any other holder. `nextHolder(seller)` says which one.

## The example app

```
npm run example     # then open http://localhost:4000
```

[`example/app.ts`](example/app.ts) is a small app that is not Stub, with a button "Sell my locked shares". [`example/test-holder.ts`](example/test-holder.ts) stands in for your user's wallet and the fund's issuer, so you can try it without either.

`npm run test:kit` runs every call on testnet and reads the results back with other code.

It is testnet only, and [nobody outside has audited it](../AUDIT.md). For other languages, use [the contracts' own calls](../docs/for-apps.md).
