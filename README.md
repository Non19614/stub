# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**7 visits, 7 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-27 16:41 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 7 | 7 | 0 | 40s, slowest 44s |
| buy | 7 | 7 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 7 | 7 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/515755e385c569d31635cf3472956defeaa771976a64d8cc92edb2a7a5bac594), 4.4s
  - The test issuer approved your sale's own holding contract, 4.5s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/030f61af966c75e15bdcbe08fe8c310f21b38a05d9a8c9a9a8d80bf22fc7969f), 5.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/266851338b958e7bbff4305c40bf5a85160744a58204130ac89f5f6277078a9c), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/c40f36e77461c208ef7a29df129df4ec094e85eb93e1bdb1ba65220cdd58e39d), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/3f5c6ec6c3c59b758077f44e1f06927c8aa8ce257b1d97e4d05e36c6ddbe83bd), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/4560317c3dafac331c899e2c71596ecd1a543848cdab618d6b3874761fa30b0a), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/52376a5226f50f95662cecedc3edb97ccaa5431d50e9fb3dd8b1e25d21d65eee), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/95e87c3354c1437fcb91a9bbebc97ca990f1428045f8c5ee9a2d60836a13b090), 3.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/b6804069e77d930ce84489778d967b4a16fc0cd2ccea9aca12f04f5ad6319212), 3.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/04a895cbc01ee46a1e95cc57f057c18bce8847c225566211476eae34cbd6a9a5), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/6ce4f5b1fd3ad037fe80effa1ee604af93d491e7f750ab097c33c20fd68de105), 5.5s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/37d86550934581694991bae89c470477c8eeabbf4eeb7521322664732d39cde1), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/241775f3f83717adda4e59a39ca66c8a8195e79b2256e68b58108c4b7f6ebf14), 4.6s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/56c61892282c4bc9ffd643be561b056351de274be2a16c912e127f7452cdbe8b), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/7ee3c40102da05b0a305f38df9b3de6c2664c62c119ffd253c08bc5dff224d30), 4.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/7796902a538c9c56c0d6ba98324f4243c5ce1f15751f0a9c33d6a8d2232345ba), 3.2s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/d2a114bc04c8a387ea96d73257f4aa7b1ba7340aadb377d4d28f5454a48e4b08), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x15cdb99a397106ba803d078aa73bc0a33a6c7ee77b0db6706107d242d69ab8fc), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/4512418396f89e589b97d1d85cc63c8beb1ed6320834dd6c696dde879425b744), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/a0211cc61dd877b5d49593c6e44240a0d67ad032f00dc5cf1b6a61e8cde993a7), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/1367938d9bc763c4ac1d047a53d3c45e7f9cc658d1e04d518435671ad10ee3ce), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/aab4f9591e36f93d72e30469de06624703123655860de02b6b6f462ca11112c6), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/8ca3c672b6d82aa5b02b5c2b6004965e2fb7a224dc0795a37c49d25e8778f461), 5.3s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/dd2fd4f1dcbdf38430064a967bf6d338a22ccf63556d289bae68de362078ded8), 4.6s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
