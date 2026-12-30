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

**23 visits, 23 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 15:49 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 23 | 23 | 0 | 40s, slowest 44s |
| buy | 23 | 23 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 23 | 23 | 0 | 48s, slowest 49s |
| sell to another visitor | 11 | 11 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 11 | 11 | 0 | 244s, slowest 285s |
| sell to the pool in one press | 10 | 10 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 7 | 7 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 7 | 7 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 7 | 7 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 1 | 1 | 0 | 30s, slowest 30s |
| lend to the pool | 10 | 10 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 1 | 1 | 0 | 21s, slowest 21s |
| open a pool for a new fund, and sell to it | 5 | 5 | 0 | 80s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e9fb9bcd48b5e13965ccfb1213f960c01a6d84d44083a6752e810bc41a1332a9), 2.4s
  - The test issuer approved your sale's own holding contract, 0.6s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/8c9dd0458d097a87b06449fb450562613f20d58a3f54eedacdc5993b025a4aeb), 4.9s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/e74d289888113509fc95458e64115848bac23bf9bdbf58597facdb4584d57965), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d6d7318fb77ceb54cc1f6e84b345bf38c92af66ef2633da77e342a0818804910), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/09de95eaca32ae8dc24177691ff0458463f2561cc5909659497bc656b6415a4a), 4.8s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/8dec3abb086914dbe12fc05f03b1e2444d5eeeed2a91bf8ce77042977d2ccc96), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/83aef82b71c1dc1052d8e10192320b120960cec7acbe70d46e8f7475ce09ad5e), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/fb1b68317cc1de12f254d4ef072d85e43c3a9efbdab2055b86b1f92e572b6c96), 4.1s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/45b1d924efce0e61e9691c25a0a60da25df3c25f657fa264431afac157419c1b), 2.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/beea6d67775aeb66cb4c0f7cef621c2c0f4bbe6a6e8e7d32fd4af80b0132c6ad), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/7dec62ba0f63fc8ac3dd0a816ff8b71588b77bb9eabc8fc95964d4235179df68), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6d9cd3797e22807b210dff9e6d882ab17480bc43e60a5f27de49f17f2b2c689a), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/886c604e0cb21dade42086933cbe76c50fd2c5311ff7c6647ff86ab45f8bcf99), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/bb10c57655988ef7c4b9f22c24f944353f99f00a3342281209311518c3513bf8), 5.0s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/a7bdf0c74b269de464718345156932bcab05e21e22c61c191c4800def44643cc), 5.0s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/083fa9f62bffac1b850891791994842cf30758acc974b2cb59cea29e7fccdfdd), 2.9s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/b982425ca4620a920ad4340cab58bef1331bdad0dd6ef1fbebdbb87257e85bee), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x486a54d7777253a60cfbfd3245f1b6eaaadf51a3fb9cbf0137e23d1595977a34), 0.6s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/48877973104ecb1b8f94fe9c8a595bf418b885c0b16f56baf1df25c78d3a70c7), 9.5s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/e678c41d10c23dab59cb7b9cddd20393f5a5e78b62d405284a52de01d43f8fe4), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/27f1026da1364af847af10d7f2e749346e39a1d9c69f35007c2af7547faad972), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/4f8ab396fe4210f5282303d6ffe0b4ecc31082029816c30eaa0f620bed342732), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/07792622cd4236e743a1f7f8eacd189a07353740cce629ee9af2dc45ecabde7d), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2d82e67d89896499df8a973b94e04dcdc0fa9582c6c20f609b38e711543d75e0), 4.9s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/a00ebfcf1da179840596c56c65603b7572e29bf1f0b85bcdf676ecab2fc5465e), 4.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/82ffcc001b95d081c55b9bcbe316c575aa48d52b1edb44bee69dbab236409b03), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/9fe0f0e6b2483f5e1302eee89cf58c803dd64db49a5f1754c1e01b469cf62b51), 4.2s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/197c94f2c3bbd28a0d987a4bed80fd1acd6ee5e523fa4963e1eb65d734c16d99), 2.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/73f80823393f8647358b03384f34d83b7e05df0629bee1ab5e8695a3d49043e0), 4.1s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/1257f0b5ba11593e5dcbf8dcd7eeef38b0ac992d7bc7d1260e1dc54fec6a37bd), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/96e01ab7f998b0b1e4316d41580f4043d84e762a8db1255d544798d9fffa55f9), 0.3s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/5c13ca7d63de19eb0645954d0ded16da320b0e2a0216b5243cb6f8a26968399e), 4.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/3c0f5edefc34b57a8c65c346712577187d9f8838472163303761beae8abe77e6), 2.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/daa97066eadc4798649e964bf0ad63a9cd5b7fba4ead27ebb569282ce2d09848), 4.9s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/333270e449f08b71d298b3c54ea2a17e052bed4fc5fc7aa7f3ca19439c72bfb8), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/f530d8fb36c6234f8bb745a9fa3a26a8689a7af0e5508f20aa5fd70f0fec08c0), 0.3s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/9d5513d964144a547fa3866078a96b55a9a146b1e267a938ac53ba8227b2f88e), 5.0s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/1f500de0d884e7c6ab4fb8f874336f88827e9490adb19bdd9cd6067846dbacaa), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/ad40784bbe4ff09d18f054d577b929b5654d6c1566ad9dff4ad7d06d2c21fd02), 4.9s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/d82a08541d6e4bc929b04250919781fc992e091b5b6be50eb9460be3735b63ca), 4.9s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e259f81d7ff164c13495bfca1c06796e833c1e9281a79d2835dd255867dccdc8), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/3571573232e3c96ccd887e86bd5bd247c264b015ba274b8d3e8ce2afdb0359db), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/84f35224a99aa965aca918cbf7067b8bf54522b20a56915e6b11047d8a121ee7), 5.0s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a72b83a5cc4b3a4627cc1f90845b4fccdce67f03af86034cbea7fcde38b35103), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/ab3e6403d1828bbc8c971fbd16e8e5d5487629e99428c755be6319a8e8374409), 5.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/0eb5d44c7beb3db5a657a6620bbef67146cd73a47b797d1d72349706d4b52273), 4.9s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/695bcf02bc4ffe398e49780b1d599cc678a47985ea5979fb70ddf176df8e223a), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/34ea1269a4238bc4f855dc125a68ffbbd11fe78b1305371e1f627475a0c068ea), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/b5e2a20050ad6890aca0734d24bea31fad7d4217e9b3d2d4c9dab96c8455ebea), 4.9s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/1714920e2cb385d9d8f01170281e9c867fe6017bbfd1b943f020d48de33a111a), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/c17e269042e5273807c8a10de1feb78c026268989b29b943778c79b4988796a8), 5.0s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f9d10e445ffd958159b1493d283fe9bcbea98bfcbc70522bedc07ccff399a79e), 6.0s
  - The test issuer approved your sale's own holding contract, 1.2s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/538d01e4f16c53e3d79066e3dfc7c744593ddf85c53f5d5fc1d44ed81d6df292), 3.4s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/7ae228261c871fc066cdc60ec2aff6a083d13fc2f656725d387ee96e996b960c), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/fad0d13cb3146b1b54ec5f6a0af90bfc880f06c2533dc0fcbb27d21c657f0bc6), 5.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/4ae6a3148db8b2e9dbb22686088449b588627a1a84c9b9eeba5570d12c2d82d6), 4.9s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/01643cbbc6c59d78377b4f30d1874561c9bceba62170a407164c2d7ead285046), 5.3s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/cab32b9ae7ac93eb6b349a1c0f261156d31b162e3fbdcde949bedb5fc611f23f), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/b40553d844ac5cba2753595ac793cbe6dba466487b1de4c71d100f13d23e385f), 4.9s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/973d4b8d347b1fafc5bfa1cfde1e177f182fa845fab9e8219ebfea62f011bdd4), 4.1s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/03c022a1af00eebd8a1eaf0613b1fa1159fe859112ba330d9ba9356d4774c5fe), 1.4s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/beac92a1e1471dcb50dd4931cb07994c0d88d2903b7fae2d31b4ea51c7a8b5dd), 5.4s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/5548407e987c9ebfbb36a32e9f03143a1dfe33e48b0bcb7dcffffb649f0d6468), 4.9s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/b27d2e4a43b7510039cba5825ec8329972fcaa74b2c535294d189d16ed16643e), 5.0s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 317](https://stellar.expert/explorer/testnet/tx/8ecd63b7814212e41ae2aee33fc6458b733b3f31a7a1bd13290e72069b24c4a2), 9.6s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/302e58872524e499fc41b3fa438426bce0801e60b8ca477329ed4fc4099229a0), 5.0s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
