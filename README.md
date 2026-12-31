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

**26 visits, 26 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-31 01:41 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 26 | 26 | 0 | 40s, slowest 44s |
| buy | 26 | 26 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 26 | 26 | 0 | 48s, slowest 49s |
| sell to another visitor | 14 | 14 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 14 | 14 | 0 | 239s, slowest 285s |
| sell to the pool in one press | 13 | 13 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 10 | 10 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 10 | 10 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 10 | 10 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 4 | 4 | 0 | 30s, slowest 30s |
| lend to the pool | 13 | 13 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 4 | 4 | 0 | 23s, slowest 25s |
| open a pool for a new fund, and sell to it | 8 | 8 | 0 | 80s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-31 01:41 | [sale 347](https://stub-puce.vercel.app/sale/347), 39s | [sale 348](https://stub-puce.vercel.app/sale/348), 38s | [sale 349](https://stub-puce.vercel.app/sale/349), 48s | [sale 350](https://stub-puce.vercel.app/sale/350), 66s | [sale 351](https://stub-puce.vercel.app/sale/351), 235s | [sale 352](https://stub-puce.vercel.app/sale/352), 80s | [sale 353](https://stub-puce.vercel.app/sale/353), 30s | [sale 354](https://stub-puce.vercel.app/sale/354), 30s | [sale 355](https://stub-puce.vercel.app/sale/355), 25s | [sale 356](https://stub-puce.vercel.app/sale/356), 29s | ok, 25s | ok, 25s | [sale 357](https://stub-puce.vercel.app/sale/357), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52880442642) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/3f80bca0f4dc507621e9b716082d495e0c4e154d5173c8ca6ce8bb0619c5d070), 4.6s
  - The test issuer approved your sale's own holding contract, 0.4s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/b725046d80c3fd10f99e8bfa566fcddb7b129c05552b7d4fef53a7fc17f72b27), 4.7s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/cf20ee2661d80f8ad34e611ddb4a134e42b764ee3d940487f565f37cc4259d67), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/42de9960b913a66652d420bd3f9820d5f45ef8d4a6c5a96cdb6bfffb45f4de25), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d70106cf250ef36b68fb9332b6c22b0e2f8566bcdeb391579fc6036f869df5ba), 4.7s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/33ca559a0ea38669c35aa843e36da39749822a5bf7b18e10e7a8385bef9816b3), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/63090d3c1c8cf2f9d960b5849fdb55739fd41de2e72df4492c3c2bb9be802b0b), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/552e62c3b08c9fc47126fbc0280f29e8e52b648fd495ec9e741e7ce617b02718), 3.2s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/fe613e4025c459bcbf29ae3acb4179e03d1374d388b6699cc9bc106c673dde64), 2.8s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/f0de6ce8c9f9361f739658fa42c8e0bd94fd389c0ccb67836377a669c88f52b9), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/bd7aec4ffdd3bcd1abb20a986da74e887eacd7769624e7f1450ccc1bc59af17e), 5.5s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/fd1407b2b4ade433a8bdcd4779bf27c6634b7b0b88030ad3ebd9ec7a5c3e9671), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/f2263b2ebf811d58e60d589422f38a1740d67d67f1fa9de4ac0d52bc19ae78d9), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/a489a77a257a711fc52a9730dfca3b74175567a003a3b3aa0370023932ed12b5), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/9eb3a6055b498594b73178b57523809db528dee92fd40b32f12bcaaa2fdb7390), 4.7s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/b8eff41ad7d18b57f0d3fbff711913ea26b849d802e545af9b4378b328917962), 3.5s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/0a7e732c9eb280288ed0dc5e9d68256fc06fc416b855b62e34a6190c6f00b7e3), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x167dfb08551dbaca79bb4b85b9f3f443882205e28f92a776133a23c603cdf543), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/3923fba82caca32e446f209cf7f757b89520114bf2192ad930aa1e66570ab947), 5.6s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/f5623bb8e910bc959d136627ebe907e47696d6f931e1c72e4da7b305ddf69845), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/03cbe560b868e28c211f70609dcfe8a8cd615fa4ef0bb6a336dc2f483f17a315), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/f1ed1d0721a484156a0755c7d79827e8c903d1fa93dae1990dcd48f951438c5a), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/d497a5ddc094c545e0efe9ea6ba090b5237223b10de535a06d9317739b6e383e), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/d2e47c824a32e3620dad9820f2552d6580ace4133bb391dc39a1c97f05d3c874), 4.7s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/76454677d05f3f847512e3d25b9fa56b4dab6de507120f5bb35a887e95a82922), 4.7s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/82ce3daac4deb1260ee60537d86956bc4ac171bc7a2d6847b83cc30cb5c42de3), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c9217318d08b8d8fdcebade2ab55408b0c1daf0e8a709ba8a1d0488f19a0acf9), 4.7s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/dc6f7d30e056a98b48e096953f5d361214ae7b84a1033b8e9b9caf965323c1c7), 3.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/daa577a2a4ef0a37ecfef8ee2120033ca3c09045b48457faa03fd42222007a69), 3.1s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/8a688ead19cfaf970eafa2cf527f52a1afbb4925bb1e3d1e73a6f69db3260483), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/34974fed0cc75d49279ce3ec8d14e38da49f9a10d303ca3010254d14311e2cbc), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/6c5dd9c28f8174d9e63221f08be60f17113a711d3b3eb99e2bafbd360c17ffbf), 4.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/b1164f6b0f495dfb9dd78ed153666736c709a36360288d79972cceb4eb547a74), 2.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/dbdcf507995a9d5fd5dbb30ffd3ddadc5a99ff9573900c732200fcbec6fa45d9), 4.7s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/7311072d2a40ff0e0c5c50a826ed8a834545c7af1a0b27150371c012639d0b48), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/339edacd823882725a4f454a214fd28c946cd954a8f39ed2e45f11ab114f25ce), 0.6s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/be43c4c8b918b7fcecd44c07d166b90684cfd9f1e52885f5345dc9682c8db9cd), 4.8s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/29cab58ad3f66b2bccb5732d8346b451e567c5bb0cd7e4078aacdd1f719fcc64), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/7428913829d918f4ef906c0c5a751ee652b2d82f6acc2318519547766df40ead), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/9d0fd92c51bac1c321b3471dd11c252564b645f28a8f684b664373bafb26aeaf), 4.7s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/d3bc4425b2bd2dcc2d936d8037740c2253c79def56c0d28f02943399a0787906), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/a8f76c5cfb960c8a9d5d59c7965d4871d47b847ca93198718fbf634fc3c56b0e), 0.4s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/3278d7c30f3127f4643b48b43e823785599491d0ba01ea1e1e89aac6432c8229), 4.8s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/09895795d58054a22fb75937dfa679a1529309da86d87ac9fa3b857d5277bad4), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/bd963d2759fc1ec0f53e3678ac8008b74cfd82afddb4a329ba71c4005fdb13a2), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/a0c6fdf1b8efdd9094dcdc8f19cce0e7fa8e7dd358a04d33722dc0dd09f61757), 4.7s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/3cab2cb76227e1e79cf43660f372f293c3b74423c2fc1dee439e9532a9d753cf), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/1c7ef069a709736beccac08d334fc0694dca082c1e718ddfec938512b28d6bc8), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/c46a36c3f97a8b0b80772529dcfef858f1154cfaab90c55f57f1835c48a5d733), 4.8s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/f2671b6aeb61a99e7788ff6074089bea8638dc7a4db6dc3bb86de6f6275367e7), 4.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/217c6a7acbbf95de8e59d0004bb318115a715105eba0c01c6146ddc1c46b491a), 4.8s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ba5ca6ca0097e64993d1e6ef38b504cb4c9fe8d688a73442d735f6561f9d89d8), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/5a3852c9af1a4d89188a6e65b198f7fb109013982bd9fbada80f6362c0a9d1fd), 0.0s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/d6c51bd6400fc6d7174358029053212fb23ddd29c67ff2b88e16a56722ae9c57), 4.8s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/c1659530c231d0fe91c88bc886f1930eb19309abe5555f5017cceabd477e9b1e), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/4918f0f831bd48c05abf831a903df584801a40849691e87fd0063009fec7c410), 4.8s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/8adef2af58ad10a149c9937f427a6a0e2b83279b294fe76dcd7d17512e48bf53), 4.7s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/721819a6f5b4ce0a46f3110b36488dfb012812dfca7fca13ab22f0d13552355a), 6.6s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/a71d81b96a1a9867370024909e589b62e532934d09b6b34b96d7c66e52c2b66e), 4.6s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/3bdb371fae4a57a2bc68e6e448dd8157708c27152ad2189a8a2381f688b721a0), 5.4s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/cffa1654a0c9719c8350f7f74d72869f70b7fc54093b0d70654e78605b259dab), 3.9s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/fa4dc5c14c947949253b288b80537060b05c2b4d5d7e6abe2308c8d09fe1a8cb), 5.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/d7a9e2069ceafcf3392c008661753bc2254483bc8ccdc664c9bf1d8a9635c55d), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/307b3d64ca92884398316a153130662096875f97e36b97a019ef94201a1214d8), 5.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/c1479968b493da9f712d77ab8152504eeb7bfae967177c4ef8ba3fc30c8b485c), 3.9s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 357](https://stellar.expert/explorer/testnet/tx/8dd64da8d38ea68deb31f9db0e41614a13f0a403dcfb731080adc8b827337ed5), 10.0s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/3c743164c33e74980e847b117f7178f0801cb3f82c06509bf3486afcdc193472), 4.8s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
