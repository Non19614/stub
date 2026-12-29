# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Last, it sells in a fund that lets out 40 shares a quarter, and waits for its clock.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**13 visits, 13 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-29 17:56 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 13 | 13 | 0 | 41s, slowest 44s |
| buy | 13 | 13 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 13 | 13 | 0 | 48s, slowest 49s |
| sell to another visitor | 1 | 1 | 0 | 83s, slowest 83s |
| sell in a quarterly fund | 1 | 1 | 0 | 244s, slowest 244s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Checks | Log |
|---|---|---|---|---|---|---|---|
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/01f1eaf73c065ee94bed3be753c09028431278b3c79153bef08ef0befc527ecf), 6.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/dcaedf31fe030d14d09d5dc44680689599ac19c309b559f74aff37439a0df6fe), 0.1s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/bdddb11cf374394998f828cbb9e3bfa4423f9fc9344c0e76dd1427df3a6113d3), 4.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/e1366d777b99abff6487ccf1659858bc4c2746a972b3204fd461a61008268486), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b6fa454d1fe1a50d6bff77b62e4525ac3c511173e408853acda5ba18dc40cb09), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/a0933caaa0f927a8ed782bf02d694ac654ef4929287f01fee20b841a184391f7), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/e7d1b3640e6e96dde19fa458182563ef92c5485743f6a80e8af1564ab147be9d), 3.1s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/99d8be204807cc9eb9dd4a0fac9fed82496ff60c99507b57d838d921b3cec0a8), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/6edc3f7f6146e9275e15ffa534a9f9fb13cdc8a2e4eaf00955bde208447e31c1), 3.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/f929419d4eaf539fca379ad1db7557498bb2af8b7e3337b14a28d13a33f349d0), 3.1s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/63b02add7ffe06121dd32394c01ee3f4ca85e9bda1e84b317e1fb1563aee9d21), 10.4s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/ff862d02fc4ec9b2f23761fb0c60ab76fc93320c5fe6f968badfcaf362838839), 4.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/58646f39223a63a4590072dc3ce2daa4ef4245acbe49036bd15db3ed7e2ba2d1), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/859df46d15612fda819baa6676075a515cdc8c12f20985bbeaa6da211eefe4e4), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/d8ba589fb67490af93b0d454fe62504b8a6728ef1e5f8a5392ba5f12da3d01b3), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/caca29fe1a79582251c135910fd52eec5ea3fc1df106f337412572dd162694be), 5.3s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/632a2d37da22432083d467108359c0e4967e489e08c921da2242488d9f0d4a11), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/06970c349afc2a0244bbc93ae78c39229418a306b5eb3b701c05f8d798d1c8e4), 10.1s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x7f26d04edbe100510886701df3c1bee76054d191957d45cf3b41c2f88a0d9533), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/ae6e8ac09d8c37ecc1bc19ceded26288c49bb70300af30ce11499d67fd4a1bd8), 5.0s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/2aed00fcae8a715628f0291fa5df0f606b529f71271158400cdd579e41ba4951), 5.5s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/8631b0b7dbeeb508765c74150fa16a368965d40200fcfa5f74d6ff4784904e12), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/12d916baaf860ad5590f8fe8d3883b9c26239a09dac72eeb7d56bb3af4583500), 4.6s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/8f4cee898bf667a47d5f166fe1cb5f871ebd5d1bb6e7d915d055b738c37ce0a8), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/19798873e1f4fc6d0f0eb99d56ae20e63dd8d89f0f4bdef4098414f504652787), 4.5s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/268efe1e578dd1effa8997ddcc54b18b9c38c8d4aefc3a0f65ce522bf5a77df0), 4.6s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/223e46457832560ca5a571f3204c50bb3076c5d2b8efddcd7e19197c14dbd792), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/55a26796a365d51a91a6b6b2b837a5a408b1081d11756702bf32d63689e282e5), 5.3s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/ddfc2820744dc7162ae276c489caecb5ca32408864c96b3b28ecfe9e86542750), 2.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/20c1d9629fd8910846d3bd50921c411f8dd4ce8c6c21480936c719d75508d74c), 4.6s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
