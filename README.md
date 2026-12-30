# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pool in one press, and puts money in that pool and takes it out.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**15 visits, 15 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 03:30 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 15 | 15 | 0 | 40s, slowest 44s |
| buy | 15 | 15 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 15 | 15 | 0 | 48s, slowest 49s |
| sell to another visitor | 3 | 3 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 3 | 3 | 0 | 255s, slowest 275s |
| sell to the pool in one press | 2 | 2 | 0 | 80s, slowest 80s |
| lend to the pool | 2 | 2 | 0 | 22s, slowest 24s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Lend | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 03:30 | [sale 192](https://stub-puce.vercel.app/sale/192), 37s | [sale 193](https://stub-puce.vercel.app/sale/193), 38s | [sale 194](https://stub-puce.vercel.app/sale/194), 49s | [sale 195](https://stub-puce.vercel.app/sale/195), 66s | [sale 196](https://stub-puce.vercel.app/sale/196), 275s | [sale 197](https://stub-puce.vercel.app/sale/197), 80s | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52671390990) |
| 2026-12-29 23:57 | [sale 183](https://stub-puce.vercel.app/sale/183), 40s | [sale 184](https://stub-puce.vercel.app/sale/184), 39s | [sale 185](https://stub-puce.vercel.app/sale/185), 48s | [sale 186](https://stub-puce.vercel.app/sale/186), 67s | [sale 187](https://stub-puce.vercel.app/sale/187), 255s | [sale 188](https://stub-puce.vercel.app/sale/188), 79s | ok, 20s | ok | [log](https://github.com/Non19614/stub/actions/runs/52641298696) |
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/de63e0986079a7342dff6c09f25f55ccc3db7c295bfd5fe3969008f2fd80a423), 2.0s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/5984f6987eaa15a59ba25aa48f9bcbadf5ec3ef068e09f0babad6990221d7479), 5.1s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/bf033395496328626ee41c4d08a03340221c9da05175bd84628f60f2edb92222), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/1ad39487d0b56cefd9508275cac1f8f9235d30ab1e74d7bfd2fe7e31c8e13966), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/bfedb70d1c3cd8c62d591a2a603efb168757f22a13c951a605ce9aef7df88a59), 5.2s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/8ac944dc66c0e2622f48a805106341562a2ad5f541ae8e430c613d54e7ae8e53), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/277a77272a68e9a6fbf19ad24df969058535e361564e8ed6e61b2929c9a8fafa), 4.5s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/6e848c041040e0e4e5d58d5e85126e648e614ef253464fcde7e517f1b2900855), 4.4s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/5b323523b929369654d3beec71569a3a7ee6b5cc170cf72707deb0d6f26f3f39), 3.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/33f1bb373e25609763b1455afeda16f4945a7b18127d43e4ded82369a6b94a20), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f016ddc42c6967837de83066687a37d1afc6a23e1f6ae33837e1a3fc7f0af23f), 5.1s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/065bc62e633f9e4a5d6c08363e4b77030592de7f75a0c6561db9f0dd4200f4bb), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/cc70ae7e5974b849d0d620976bbdeda64dd96fe39f8dea37292da207c7bd5ea7), 3.8s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/f78c92b45f427b44b02acc15f189354508b6095e816d1b350108fd4a061f886a), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/14205b91dd0c0847c0538aa24fa9383ac027b470a5a33e135f5bc18f56a01647), 5.1s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/91df931cccc25b76e2fa59be142d1d04f83dede4c02aa53dcff066ba1e9c6c78), 3.4s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/03331973e4fe3afe3ed017a0fc6cdb9fece4416ccf125a43019418df398b006f), 10.6s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x74a8835f5d685d1aaf6d4b4bed6a0a7f967c4185ac369b96aa0927bc5bb20e5e), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/e4daa9e9b6d9f28127157cc62fedddd12494f7e1ae3d3617e6049c6f6cafc26e), 4.9s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/e80cbc3ef4d258e7c45710e1d766f635b9a33fa22303bdccd90f574d7ff967c1), 5.2s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/4c1d0b1544506fdf2a8db396a851081ead275ebe125edc1b9f676196fedeab2c), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/5deb8ee389b8b2a9093efcedd61d0882d7e15ad4f41a82f964d3ae1914b4beb4), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/221c2a3c048b1203c1d3b1aff1a5bf4e4c000cdd149a488dd757f4f781f2d957), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3dd1deb3d9f1c860dbdb2dcf8fb93bd7c8509bc025ebe99eeeb89e95e2c53a38), 5.8s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/5f8eb921ae24e7b331e68fe23adb74e1a8410bb7447621e49f386d4a7d526145), 5.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/531a2d8135cadbd482758e2595d31495921975471b879e820d18582f23238bff), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/33d38af189b4649a20c804ecded293b160f6110e37402c7845a3d71051b3906a), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/bd42acf2e03dd82ebd791b1ea9cb5e0912e374ab6d336027399da4a606e6a6de), 3.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/0aec132921bbe832d2e208ca3a5442085d37add4661d6692c99477ebdb18463b), 3.7s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/d54185677f535890feac2410f10301fd974aee7427ad9407dc040337094d86c1), 1.9s
  - The test issuer approved your sale's own holding contract, 4.5s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/a0f065678ce850f1debc3f8990752262768b2e8d1cc41949c4f568d3a59afc29), 5.2s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/36175c28aade6aa26c49366038d0b42e41e8e3518cf06656afd06080c744de2d), 3.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/aab40ebf49cd2f9fdd88033848b9966fe850cd513a2e704ac051613ed89afa90), 5.1s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/4aeeb1c66bf011bcd2fe62efefe1c4eb037c74d97b51e2eb30a49aeccfa7cba4), 6.2s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/5c72c9e35050103e975291cdd1d6fb2a5f0fc442a09423c8f05e6d62f5c672d2), 4.5s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/dbaada7401ef84fe386758c73bd54472facde893e23c81ec5f3d191ca6a94d46), 5.1s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/0f6cf758f18e1ca9be7800176f20f24bca0b1d91acaf37be27e277f8bed31f0f), 4.4s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
