# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**8 visits, 8 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-28 01:28 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 8 | 8 | 0 | 40s, slowest 44s |
| buy | 8 | 8 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 8 | 8 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/56b74724ea33b7c742480c47b578860585c5e666498c5d9cd215b57dfa11efe1), 3.5s
  - The test issuer approved your sale's own holding contract, 5.4s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/e68fd728eefdf877dd49140216f9db14d3ab5d47d9104c563750d9a769425ee9), 4.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/d8958b27db39e02b20b96310d5d6c5100479d5ff03917297f947ede30a818acb), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/995f7cf97e520f9dd27ad901c90fee9fea8fad76263142e71dfd519a78bdf611), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/8186fe5051fab5a4189dd438351110c81b03108cd2f68e677aab4ae27d353622), 4.2s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a83cffb9e2d78f6d02b75220be4ed320cf1cf7a2e2b808217a598784a51dfe92), 4.6s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/f6a037e5fd39fb6203a34107eba8a6d6cfc30524bd160600542aa32db7550fc3), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/1d1630f129a09bc22a36d0286d60fbcbc7a25d93cef4bb3a0f84a199826f566a), 4.2s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/b4b49d630de074a4f31f5e009965e2db8f5ce1eb16c0d67e1cd98da98b91c922), 3.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/b2c53c681b753c49dbb2c7af6630859796ea173978daf6d1e680129d8ccbf02b), 10.6s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/68da638b56db27e15edb20e8c48d0a8b14f2ddb40bdf5815ba914c9582451f91), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/8bbbfe07ed51ad85d61a492217b4cd385844d2f9a138c64c90775d85e3b87aa2), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/dcb73e2ba3295b14e7c052df33ef518a01a1a45ecc37f20eca82c0d7ef201f65), 4.6s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/e38b7a4270ea1b52f3bbb5efa585bcbd3dddd9333cf370a49d8bdf2f292754ff), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c20baf01d18239c8de47fe0279027a585fb90fb5c9f2053de20c165a978011e4), 5.0s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/b1ec1434f6405b619d5797cc1d8dd2f15fc73be31cefe15e19158bc40b5c3a27), 2.2s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/b46afc8b77671ee7674f50ece04b7f8bf7637ee58acaed540cfad20bd4b5ed01), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x0d3aafb3845e008faae8f0e1974e25ca5e55e3da6718ef139b858e0bbea655a3), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/13d9a95385a72a0dc50efbda000a1e93d470f1391ebb9e5dd1a6f8dabdd6fdec), 5.4s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/defa0b0cf0d6a79bc1ba8bf5d385d375942d0ae3ef32db51474a67085c6c5be1), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/047c9d7dab5334419357a43cffa828135b71f1018e8b91a3419e59c74fc4a67b), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/237dbc0c8afcaffdb1d63394422e53b5a0f9dda306952a1641859d2bc139a0c1), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/20ed1316f38d3334fa47051de9b4baeed523a2ee3f9c0efee61d556d35be72c3), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4be5b8e3210105416b304187d38421ac30802da1b0e023cb9f05e904a9b941c0), 4.9s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
