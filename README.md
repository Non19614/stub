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

**24 visits, 24 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 16:04 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 24 | 24 | 0 | 40s, slowest 44s |
| buy | 24 | 24 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 24 | 24 | 0 | 48s, slowest 49s |
| sell to another visitor | 12 | 12 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 12 | 12 | 0 | 250s, slowest 285s |
| sell to the pool in one press | 11 | 11 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 8 | 8 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 8 | 8 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 8 | 8 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 2 | 2 | 0 | 30s, slowest 30s |
| lend to the pool | 11 | 11 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 2 | 2 | 0 | 21s, slowest 21s |
| open a pool for a new fund, and sell to it | 6 | 6 | 0 | 79s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/980e5e216265799b690c4883c47bea7908f901b47e28e1f1100124b1b0db91e7), 5.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/4598989c404883d1901cd4e1b0475b09c26f28cf1594e79e0dfe7e066b7d53a0), 0.2s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/36ae8b7ee2c08223db8665a8b2e8eeb96cd3dd0d73135e18982d09e20a04fc2e), 5.1s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/520fd9048f7f8895b92ded4e4d9eaad08b3c0df234ef6ebf7c10e3d8606a71a6), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/7b1f9fe79206901aab166e5e9ac7d2c03a2198e2f383f695ef05b59e04bcf2ef), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f6c346296e5ee8fadd3d2da06a52bb2576c8388f1dd93dd68b84ac1c4c1b69c4), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a644e71ae7db14634f43b94470d5ecef4626ea993fc03b1cb56a66fc7bac657c), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/fa20613491010d2322b5af8003e65a7dbf79aa28d315d40a9bf1102710b83077), 4.5s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/d7677cf8c0fab4c8abdada2f0b7de5ac480e511a29a95002ab6db498c441325c), 4.4s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/14c0a683677b86af2fdfebc16ffceaf65fc884c6cc6cee9d69c6a59e5d1ddd54), 3.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/5d42116f7546f992d08f8ada79115086f2f57a9d3381e7f88ea83440b7dbbfb4), 9.6s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d1fb61d273b0d40fb64ddff1147ffb3f331587afbf73c545598989ff53e9ac38), 5.1s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c874189904579d19350eeedac4ac866834910bb7793e449692a502402b214a86), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/4ac1f1881a746068393941484dc00d2bed84744fdc59bc597c1075401720f8fd), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/f71b267e5d954c0974e9fa717b576a78997e5ba20f7aad9f8a48c1d3ddc6be8b), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/ebf7395ca85e9c4aeebea87c6a70fa60016021560685ff332680ad8caa7f841c), 5.2s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/573b72ea7bcee1b4815f936d36eaa5a15c5ac77cd8c66a4e3ab12ab02c73b8fb), 3.2s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/9b66ac35eaa4103abde9a1a1f76db27178a3bd121859089593916d3c4a78c809), 9.8s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x310e98bbace75da5762a027b79e8abe48f4a7b17c0665eea9fd0868e862e0265), 4.3s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/311939e61ad7d2b39d1c002e08f1cb57ded7a88070c9b20e7527c46e911de28e), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/2cd810a56a30253c918a307d18d31399ef01b43f979d5f9047a4162bd59474f3), 5.2s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/3689d554d1389151b23f464af28f68d3eb7fd55d8f15a4d5c18564e0c6d3d13c), 5.0s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/ec4b7218c7e9cdf1da133bbb331a34e1ca318683cd5f1d3fc7b42a585ad80cec), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/153e573824c1dba9269b5058bfd0cf00053e074d5b821107508cec183d5d6caf), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/944567df9b6860012317cb6d928f16ab56e4980118f45aafd53b21d2ce0fbef5), 5.1s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/b85c4eab3ddb207f83908d18d3cafbd0923a20536900a9f418df3c88319c3118), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/be8cb7d2f03c5f1e2dc3462b11bb2ed149bbf0831be35c66b30f20349de61321), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/676f3b0c09d1a08ed430c5d48119bcb1de306b8adb79ba54e4c04af1cae98569), 5.1s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/223cf767b05157d91b077ef935818c8c77a343f89b744bce73af64b84a3dd242), 3.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/f7cf1cbb4cd2837fc61e4d278f4e2a6b9d18cec1045b20e1576a99ca90582eb4), 4.4s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6ece222a363fe3895b42956232a14302bd83202618bb774d405bace10c04e48e), 5.6s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/6d6d8264ba5e40ea49e71a66e180b9e6f63520ed397cb492a275a172d4fc0c94), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/03e2c7b984b91f63db8edf499f9e24aa5ca0bd6831182cf2bc3d1b498023cd8f), 2.3s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/fc5188a0609ebce7da1741b07bdb321a2136fdfa1310f8138e02a14a2fa4a21d), 5.1s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/a59dc5f35af57d01471252fe795c38afa11e2f15e607fc5817b698fde56d8085), 6.4s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/15b2ba2da2673553f5f00eaf2d80fa3689e1424791bfedf6f3a431eb388b9354), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/2b83367ada9bc9e0e58ffaedc66ac0186fee1de1ed47994a94ac872ea425fb1f), 9.8s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/2d9656a55fb6395b788cb021a1c6888fe8696a8cebd84edb74c3ed5f6ba64c76), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/c352bbfe09d63b1e65201d754d827ca325c94474b64b49c157fd8dd686b3eac0), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/7b7c597eea38335f85a54a2f891d75414b2ab99e496a9a2c9280170896466ab6), 4.4s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/a3689a3ec992040d1244b78b2b5b3bb8b062556a803ce1541257befaa4f44d78), 1.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/938e9e71bd36aa65bcf62bea84dc3e0be3940b9cc8ab2a0b09c723d316323bf5), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/98b4bb33068e1271a5c747e591aa04ade8469db110cbf806919182b24f6e52b4), 5.1s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a145f76f85798dde874486c62a8d8dcd5d1498fa6bcd3d07c20a2262fd6941af), 3.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/c85280a44347333b74e2a51e00e78a6fe848f5c3a9fa6aec2e2ca3ab6339c5e1), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/7901c9db3697d751f5829538d210341375b06692c970123da35dbcd18442631a), 4.4s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/558d7be96f6058b2642536f1ca34244d20349a3b33ddf48c355c4ad6a4e9d20e), 2.1s
  - The test issuer approved your sale's own holding contract, 5.3s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/476c4384ac18240a65671a1087f20034cbda4cfe9f8d738c44064fab1c6162c6), 4.5s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/ba68591187e1caa39848dc70b568d3f06df6ec570ff1c7d2dd6958b07c476839), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/fc2ebd963f2fd40736e987f6a95d307a914744acca31c0749c4a17afde759949), 4.5s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/20b7287ff0a410f04ec310071099930dcec74f8b4643847bd10f0aa1e3714be8), 1.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/d2d1dbf2f3fe16873fc0edafcee08df76f16e93d795869d4f8f378ff5453efb6), 5.2s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/e5b2feb672f8448d2c60e3c0a809b7acbe5efb1268b1dc33f3fdd5cce9995621), 5.3s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a339811cfac923f7bf9a1bb2218309f1c8086e7bbc2b5940c8a0e79d1ae4cfe6), 3.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/c9fe6d9e6825f3d1ef7e0a2b460b6accf1d4f46541d66293720ed716d60a1bf1), 4.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/e0ec9ff1b034a86355ffc198ba6f32914ace841ad62a0219495935b6aaee355f), 5.2s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/7b98444be6e990e05c059980a1b6126926c5cdd23b1fd9505978c5c1a49e634d), 1.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/c16b9e721dca4807547a45711f747639df294057b83efe6acd9a6fad8efc5aaf), 4.6s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/59574fdae77d0a5d1782a61742daf855f4bc78fb01f643ef3be8312dcaffa213), 5.1s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/a9b1b4e591e76f4f4eb37041a8996df0c6a6f94cec2027f3b934046a3b582a68), 4.4s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/cc94662b19983753dfff538b59582550431308f782bbd4b6f8ea7c65acf5b8d5), 1.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/4f5349bdcaebc1dc9b5ad434d6299c92d6ef54cce27148992d761c3718b04b79), 4.6s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/933cecda3243bc8534484c4abcd7ccdf512170df5066ab7e3f73e85a6adfec65), 5.1s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/369fff5eaa3ce324fffb1798567b553c68c9fd711790e6cca3519588cf91de10), 5.1s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 334](https://stellar.expert/explorer/testnet/tx/67051e6ef8574af38771eede02ba084f4766586234cae02932b5d7ba5077e495), 10.4s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/7c3e0e1bcae72fa8d2e6061b0e54e4345900e7035398fc01808ddfef0724b88f), 5.2s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
