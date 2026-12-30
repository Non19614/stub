# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pools in one press, and has the fund behind the main one pay 100%, 80% and
60% of what it said. It sells to the pool that pays 60% as well. It also puts money in both of these pools and takes it
out. And it opens a pool for a fund of its own, sends the link to another browser, which sells
there, and makes the fund pay 80%.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**25 visits, 25 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 16:19 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 25 | 25 | 0 | 41s, slowest 44s |
| buy | 25 | 25 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 25 | 25 | 0 | 48s, slowest 49s |
| sell to another visitor | 13 | 13 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 13 | 13 | 0 | 244s, slowest 285s |
| sell to the pool in one press | 12 | 12 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 9 | 9 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 9 | 9 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 9 | 9 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 3 | 3 | 0 | 30s, slowest 30s |
| lend to the pool | 12 | 12 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 3 | 3 | 0 | 21s, slowest 25s |
| open a pool for a new fund, and sell to it | 7 | 7 | 0 | 80s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 16:19 | [sale 335](https://stub-puce.vercel.app/sale/335), 41s | [sale 336](https://stub-puce.vercel.app/sale/336), 39s | [sale 337](https://stub-puce.vercel.app/sale/337), 48s | [sale 338](https://stub-puce.vercel.app/sale/338), 66s | [sale 339](https://stub-puce.vercel.app/sale/339), 221s | [sale 340](https://stub-puce.vercel.app/sale/340), 79s | [sale 341](https://stub-puce.vercel.app/sale/341), 30s | [sale 342](https://stub-puce.vercel.app/sale/342), 30s | [sale 343](https://stub-puce.vercel.app/sale/343), 24s | [sale 344](https://stub-puce.vercel.app/sale/344), 30s | ok, 25s | ok, 25s | [sale 345](https://stub-puce.vercel.app/sale/345), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52787751592) |
| 2026-12-30 16:04 | [sale 320](https://stub-puce.vercel.app/sale/320), 41s | [sale 321](https://stub-puce.vercel.app/sale/321), 39s | [sale 322](https://stub-puce.vercel.app/sale/322), 48s | [sale 325](https://stub-puce.vercel.app/sale/325), 67s | [sale 327](https://stub-puce.vercel.app/sale/327), 275s | [sale 328](https://stub-puce.vercel.app/sale/328), 79s | [sale 330](https://stub-puce.vercel.app/sale/330), 34s | [sale 331](https://stub-puce.vercel.app/sale/331), 25s | [sale 332](https://stub-puce.vercel.app/sale/332), 25s | [sale 333](https://stub-puce.vercel.app/sale/333), 30s | ok, 20s | ok, 20s | [sale 334](https://stub-puce.vercel.app/sale/334), 75s | ok | [log](https://github.com/Non19614/stub/actions/runs/52787408198) |
| 2026-12-30 15:49 | [sale 305](https://stub-puce.vercel.app/sale/305), 38s | [sale 306](https://stub-puce.vercel.app/sale/306), 38s | [sale 307](https://stub-puce.vercel.app/sale/307), 48s | [sale 308](https://stub-puce.vercel.app/sale/308), 67s | [sale 310](https://stub-puce.vercel.app/sale/310), 220s | [sale 311](https://stub-puce.vercel.app/sale/311), 80s | [sale 313](https://stub-puce.vercel.app/sale/313), 30s | [sale 314](https://stub-puce.vercel.app/sale/314), 29s | [sale 315](https://stub-puce.vercel.app/sale/315), 25s | [sale 316](https://stub-puce.vercel.app/sale/316), 30s | ok, 24s | ok, 21s | [sale 317](https://stub-puce.vercel.app/sale/317), 79s | ok | [log](https://github.com/Non19614/stub/actions/runs/52784573829) |
| 2026-12-30 14:51 | [sale 279](https://stub-puce.vercel.app/sale/279), 41s | [sale 280](https://stub-puce.vercel.app/sale/280), 38s | [sale 281](https://stub-puce.vercel.app/sale/281), 49s | [sale 282](https://stub-puce.vercel.app/sale/282), 67s | [sale 283](https://stub-puce.vercel.app/sale/283), 260s | [sale 284](https://stub-puce.vercel.app/sale/284), 80s | [sale 285](https://stub-puce.vercel.app/sale/285), 30s | [sale 286](https://stub-puce.vercel.app/sale/286), 30s | [sale 287](https://stub-puce.vercel.app/sale/287), 25s | not tried | ok, 24s | not tried | [sale 288](https://stub-puce.vercel.app/sale/288), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52774120791) |
| 2026-12-30 14:37 | [sale 269](https://stub-puce.vercel.app/sale/269), 40s | [sale 270](https://stub-puce.vercel.app/sale/270), 38s | [sale 271](https://stub-puce.vercel.app/sale/271), 48s | [sale 272](https://stub-puce.vercel.app/sale/272), 67s | [sale 273](https://stub-puce.vercel.app/sale/273), 210s | [sale 274](https://stub-puce.vercel.app/sale/274), 80s | [sale 275](https://stub-puce.vercel.app/sale/275), 30s | [sale 276](https://stub-puce.vercel.app/sale/276), 30s | [sale 277](https://stub-puce.vercel.app/sale/277), 25s | not tried | ok, 24s | not tried | [sale 278](https://stub-puce.vercel.app/sale/278), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52771629831) |
| 2026-12-30 13:26 | [sale 258](https://stub-puce.vercel.app/sale/258), 42s | [sale 259](https://stub-puce.vercel.app/sale/259), 37s | [sale 260](https://stub-puce.vercel.app/sale/260), 48s | [sale 262](https://stub-puce.vercel.app/sale/262), 82s | [sale 263](https://stub-puce.vercel.app/sale/263), 230s | [sale 264](https://stub-puce.vercel.app/sale/264), 80s | [sale 265](https://stub-puce.vercel.app/sale/265), 30s | [sale 266](https://stub-puce.vercel.app/sale/266), 30s | [sale 267](https://stub-puce.vercel.app/sale/267), 25s | not tried | ok, 24s | not tried | [sale 268](https://stub-puce.vercel.app/sale/268), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52759396006) |
| 2026-12-30 12:32 | [sale 245](https://stub-puce.vercel.app/sale/245), 43s | [sale 246](https://stub-puce.vercel.app/sale/246), 39s | [sale 247](https://stub-puce.vercel.app/sale/247), 48s | [sale 248](https://stub-puce.vercel.app/sale/248), 67s | [sale 249](https://stub-puce.vercel.app/sale/249), 230s | [sale 250](https://stub-puce.vercel.app/sale/250), 80s | [sale 251](https://stub-puce.vercel.app/sale/251), 30s | [sale 252](https://stub-puce.vercel.app/sale/252), 25s | [sale 253](https://stub-puce.vercel.app/sale/253), 20s | not tried | ok, 24s | not tried | [sale 254](https://stub-puce.vercel.app/sale/254), 75s | ok | [log](https://github.com/Non19614/stub/actions/runs/52750541854) |
| 2026-12-30 08:38 | [sale 234](https://stub-puce.vercel.app/sale/234), 39s | [sale 235](https://stub-puce.vercel.app/sale/235), 38s | [sale 236](https://stub-puce.vercel.app/sale/236), 48s | [sale 238](https://stub-puce.vercel.app/sale/238), 72s | [sale 239](https://stub-puce.vercel.app/sale/239), 260s | [sale 241](https://stub-puce.vercel.app/sale/241), 80s | [sale 242](https://stub-puce.vercel.app/sale/242), 29s | [sale 243](https://stub-puce.vercel.app/sale/243), 30s | [sale 244](https://stub-puce.vercel.app/sale/244), 25s | not tried | ok, 25s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52713388135) |
| 2026-12-30 07:10 | [sale 222](https://stub-puce.vercel.app/sale/222), 42s | [sale 223](https://stub-puce.vercel.app/sale/223), 38s | [sale 224](https://stub-puce.vercel.app/sale/224), 48s | [sale 225](https://stub-puce.vercel.app/sale/225), 67s | [sale 226](https://stub-puce.vercel.app/sale/226), 285s | [sale 229](https://stub-puce.vercel.app/sale/229), 80s | [sale 230](https://stub-puce.vercel.app/sale/230), 30s | [sale 231](https://stub-puce.vercel.app/sale/231), 30s | [sale 232](https://stub-puce.vercel.app/sale/232), 25s | not tried | ok, 25s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52700618729) |
| 2026-12-30 04:22 | [sale 198](https://stub-puce.vercel.app/sale/198), 40s | [sale 199](https://stub-puce.vercel.app/sale/199), 38s | [sale 200](https://stub-puce.vercel.app/sale/200), 48s | [sale 201](https://stub-puce.vercel.app/sale/201), 67s | [sale 202](https://stub-puce.vercel.app/sale/202), 215s | [sale 203](https://stub-puce.vercel.app/sale/203), 81s | not tried | not tried | not tried | not tried | ok, 24s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52678308252) |
| 2026-12-30 03:30 | [sale 192](https://stub-puce.vercel.app/sale/192), 37s | [sale 193](https://stub-puce.vercel.app/sale/193), 38s | [sale 194](https://stub-puce.vercel.app/sale/194), 49s | [sale 195](https://stub-puce.vercel.app/sale/195), 66s | [sale 196](https://stub-puce.vercel.app/sale/196), 275s | [sale 197](https://stub-puce.vercel.app/sale/197), 80s | not tried | not tried | not tried | not tried | ok, 24s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52671390990) |
| 2026-12-29 23:57 | [sale 183](https://stub-puce.vercel.app/sale/183), 40s | [sale 184](https://stub-puce.vercel.app/sale/184), 39s | [sale 185](https://stub-puce.vercel.app/sale/185), 48s | [sale 186](https://stub-puce.vercel.app/sale/186), 67s | [sale 187](https://stub-puce.vercel.app/sale/187), 255s | [sale 188](https://stub-puce.vercel.app/sale/188), 79s | not tried | not tried | not tried | not tried | ok, 20s | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52641298696) |
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/996231f65e0204f6d0e5b8f154e220609fa303324e70f655599333937b0b4f0e), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/4bdc6e0f6e0366071f72b478c19e886c062ca54f83db290fc88cbddd24b7ace5), 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/6d39897481d682610bc81ab82d66d8e352352e7215b9f1c7bad7d85cb83a26a5), 5.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/88f19313d300445f996f678e02b63e9eaf7fa4199c55e14f6d8910da9e178301), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b9976fa19ce5cce247de4622e9b78441f4639e49db8666728cf7c6b3c7fe6e06), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f595a0017fcfcd379606f766cc94b8929670715a0cf117d18fa4e5fad1bd8b13), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/5b667462e0a1e8796c64266f5cdbb8541717f2f747a09be657b8001002f57dc7), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/54187efb683be83037f14ff37860bd16f970148143d1f49d5d119cf4ccaba837), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/93be0b4636e0ba23294da54d1612639b01ffe4064a4e3511afd13978020f46e7), 3.5s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/6141ba196295b19439d76f69ea59ed3a779e9a05288e39202d4104084bf08a38), 3.8s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/33aab04ce594be9fce9e007962023240269e949ed079475247018147c7da1cdc), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/a53f41ded5f42f8903a1f0a846c44479bf6fe9cad676e4e30f8dfa2fddb6e9a5), 4.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/78993735db29f4b21a0b7025db4c53419c23117979e00bb6f47fd7495770c6cb), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/5f2eafeacfaf25ab6e0575d1cb2a8534f09259206639e24b37d80a2172507694), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/b4e9908e1f7fd96ea448c5927444bcff472b5a37f2e319a22632f4e4efe3696d), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4280e5d66f5fd33639118fccd3b6f517dd2329120faafce336bb30e96b73a63e), 5.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/c3f760c2fdd53c6130bd108c1305ed838fbd3a56303451cf2d85497d9012eda8), 2.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/cfb2b7126a809f13279fe3111e96c7e937cd79b2a5b100b31287dcff9a439fb2), 10.6s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xb7da5bbca4312f430de7c7a7c42e0a175fb7db4db5f1296889dab8424f57c814), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/88d28ffb42c6556f264c9bb2f33e3f11aaf2fc65c5afa6ad41a688fd992df259), 4.9s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/1b03e7a779fac61173464e4dd520831da056cc590cb6f35de192af277ac36db6), 5.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/06c94f9c7bff7728adcb8b86cb58490c254b38f28592d8a1a56f44077bed8fbf), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/7f2c56b02b89524428061690b6ec2743f4db02933ac4b80a2c9c86e2bded92cb), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/5d13e39ccec3b1ad00a60c8ddcc209166afc2ee19ef474db9f2d80a171aa6c9d), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3530d18f2ba99a456ab2f1255f99150dc834c68e5e018f119050e4da4c41483c), 5.3s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/c3be7942e9be72edcaa8238f1a6a1119ca3aea3f042fa2f17792d2c8338feb00), 4.6s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d6d404ec528af5687879841a002e06b1a75f3cbc8abbe6a94220268a04341f96), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2232f24415441a579644990f06d5a0e0089f95c35ffe209c598d04410ee582ef), 4.6s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/7c1a4a741be5c3de613695dfc005c9954c5c46b6bdc35998a83f2e116c8567b5), 3.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/59866b23452d18b1bf84b902de1be53045f03b9655ddbfe7b834a5e5e1ccdf8e), 5.3s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/618b2f2dcd85f4c4ebebda51f471c8af831292b5064f9c7ba252467f82e9f52c), 5.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/f4669c03ae3d00f5c25f380605c7b20eeb6c4b877d3deb1f588b5f0fcfaeeac0), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/263c68aef4cbfab67a03aa2ba5dfb02a94158d5c4af79df2ccc17181e230ee86), 4.6s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/6085778bb76bc778b1970afb30df639d244f7703e5315a92d0ae1183a8426110), 2.8s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/e9d56af749304bf001df1222360c3772427ab56f4376e593c0574be8c0507252), 4.6s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/4c0120537b18e1f17ba44aac0759f08fef7ed6b9af6648d6ce4954a72eb32f4b), 5.7s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/fa8bb8411285e89ee44d0b70afbc3688ac929977cbf56cb8a10d7882c6c23d5d), 5.4s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/efdaa85313b0a5412b617ebd2a58adb0cb90aeb7f8af5e36c5cc2779f288de9e), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/2a36607ee1ec9cea1428cf63cc2d2389907515a85e1f90fbbdeeb47e355f63f2), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/ea0250654aabc19508b7f082f6ded3e60c39aac1b056425d93e022a4fe3c286a), 4.4s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6e20dcfe52c70142703ea34f2164934e8543c438e1858b87efcaa824adc09846), 5.8s
  - The test issuer approved your sale's own holding contract, 0.1s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/69f01795334fe512cbd9e8a3e99a561e22f389abd9e66251c6c6124e9cddaa10), 4.7s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/afd923ffca3926fbaf6072f399b9c1db0b2e4b5ca0ffeeb34f69e9c2d26b4fbf), 4.6s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/7ffcf2181596b4edde767a208734d27f56bfc0f5784b544d4a6da741274d942b), 4.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/6cb9518d46f4f664755a3eb8524674ceb691577a51b6e6ea4ad7a331bcfa747f), 5.4s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/67f638dcb3fe7a6fe755b513c711a3cbdd26e707f59758ff3898b191f343a655), 5.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/8bbb1502563525de3f53d0e1436249f41e676a5aed4ac5af29aa8e12ad465bb1), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/189b543ba0bf3dd982c1d99792eff44108d2e5cf345a9f34f17d31174da24fc7), 4.6s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/0812e9959696a0e2b4c5c23ddd99963c3beba2dc2827906c0688665d733e9372), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/e02b7a63fa0a7c9434fdbda886a5d2c16fd0c0ca3b3095d89300ee5c949df88b), 4.7s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/1816fc99afd2916a303011b6d86725f70314318623bfbcb914474b13816d2e38), 5.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/10ff8d422f4f4fcf22f5276d4a306e445ed0251170b05574938bbaf9c3d7ae34), 0.0s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/635b69903ac4ebfef14730e139e024f165f309ac320b424c65f1c2d579ef32eb), 5.5s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a7076ef7dc101086d3a0e69cf4f12da6004e1f61ed17092aadf1493f3d3104d5), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/eb27b1b19be828a0cd5dbda5e32f941508b1de43d5f4f4c2fdd6f6e38785a7a1), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/cc0d9d4b40e85e3d7a58e6c8cb01ac4e48547214ab61c0e466d731ab7d10e0fe), 4.5s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/943aef5c05db3be385431c764652bf1aada446c84f764b1d576f3328fcb21e6a), 5.7s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/e2073db1e625ca1a16013a873635c890811e2ca6dba04b897edbb7fc744dadc9), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/57a6aa71fb4364fdbfe1023f5a6a938b68602dd1d0f3de4f64ad2fffa7e723b7), 5.4s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/2d2b5d10cd40e357decb88c0ca55aa402dfc56d01bf671a40196a673a4e9a7b1), 4.6s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/7d30b4339efd3bb072a6646d4af5d2b49dee180c28816407a7681bd7c96d0d6b), 5.8s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/01c2e1a0eb0a7c227de6f6bc540453420d4a7f28d0dfb9933da14d7371bc2b83), 5.5s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/ad913dfa1088b0ef1c583783965b8b5c9f737b9c0028ec5caaa6bba238a56a93), 4.6s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/40b5ed3e537034ee7f642b57d3b38589ada2f108c662c90da4d8b87440e85326), 4.5s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 345](https://stellar.expert/explorer/testnet/tx/16df19ef0b1b1bc62d88a5fabaccf1d789bf414b9b8bed47f38dd121414acfd0), 9.2s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/d615a46c4cbb5a25fe49865d8b29588103ea4248c3825363e6ba7718defb1586), 5.4s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
