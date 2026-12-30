# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pools in one press, and has the fund behind the main one pay 100%, 80% and
60% of what it said. It also puts money in a pool and takes it
out. And it opens a pool for a fund of its own, sends the link to another browser, which sells
there, and makes the fund pay 80%.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**20 visits, 20 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 13:26 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 20 | 20 | 0 | 40s, slowest 44s |
| buy | 20 | 20 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 20 | 20 | 0 | 48s, slowest 49s |
| sell to another visitor | 8 | 8 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 8 | 8 | 0 | 250s, slowest 285s |
| sell to the pool in one press | 7 | 7 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 4 | 4 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 4 | 4 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 4 | 4 | 0 | 25s, slowest 25s |
| lend to the pool | 7 | 7 | 0 | 24s, slowest 25s |
| open a pool for a new fund, and sell to it | 2 | 2 | 0 | 78s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 13:26 | [sale 258](https://stub-puce.vercel.app/sale/258), 42s | [sale 259](https://stub-puce.vercel.app/sale/259), 37s | [sale 260](https://stub-puce.vercel.app/sale/260), 48s | [sale 262](https://stub-puce.vercel.app/sale/262), 82s | [sale 263](https://stub-puce.vercel.app/sale/263), 230s | [sale 264](https://stub-puce.vercel.app/sale/264), 80s | [sale 265](https://stub-puce.vercel.app/sale/265), 30s | [sale 266](https://stub-puce.vercel.app/sale/266), 30s | [sale 267](https://stub-puce.vercel.app/sale/267), 25s | ok, 24s | [sale 268](https://stub-puce.vercel.app/sale/268), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52759396006) |
| 2026-12-30 12:32 | [sale 245](https://stub-puce.vercel.app/sale/245), 43s | [sale 246](https://stub-puce.vercel.app/sale/246), 39s | [sale 247](https://stub-puce.vercel.app/sale/247), 48s | [sale 248](https://stub-puce.vercel.app/sale/248), 67s | [sale 249](https://stub-puce.vercel.app/sale/249), 230s | [sale 250](https://stub-puce.vercel.app/sale/250), 80s | [sale 251](https://stub-puce.vercel.app/sale/251), 30s | [sale 252](https://stub-puce.vercel.app/sale/252), 25s | [sale 253](https://stub-puce.vercel.app/sale/253), 20s | ok, 24s | [sale 254](https://stub-puce.vercel.app/sale/254), 75s | ok | [log](https://github.com/Non19614/stub/actions/runs/52750541854) |
| 2026-12-30 08:38 | [sale 234](https://stub-puce.vercel.app/sale/234), 39s | [sale 235](https://stub-puce.vercel.app/sale/235), 38s | [sale 236](https://stub-puce.vercel.app/sale/236), 48s | [sale 238](https://stub-puce.vercel.app/sale/238), 72s | [sale 239](https://stub-puce.vercel.app/sale/239), 260s | [sale 241](https://stub-puce.vercel.app/sale/241), 80s | [sale 242](https://stub-puce.vercel.app/sale/242), 29s | [sale 243](https://stub-puce.vercel.app/sale/243), 30s | [sale 244](https://stub-puce.vercel.app/sale/244), 25s | ok, 25s | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52713388135) |
| 2026-12-30 07:10 | [sale 222](https://stub-puce.vercel.app/sale/222), 42s | [sale 223](https://stub-puce.vercel.app/sale/223), 38s | [sale 224](https://stub-puce.vercel.app/sale/224), 48s | [sale 225](https://stub-puce.vercel.app/sale/225), 67s | [sale 226](https://stub-puce.vercel.app/sale/226), 285s | [sale 229](https://stub-puce.vercel.app/sale/229), 80s | [sale 230](https://stub-puce.vercel.app/sale/230), 30s | [sale 231](https://stub-puce.vercel.app/sale/231), 30s | [sale 232](https://stub-puce.vercel.app/sale/232), 25s | ok, 25s | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52700618729) |
| 2026-12-30 04:22 | [sale 198](https://stub-puce.vercel.app/sale/198), 40s | [sale 199](https://stub-puce.vercel.app/sale/199), 38s | [sale 200](https://stub-puce.vercel.app/sale/200), 48s | [sale 201](https://stub-puce.vercel.app/sale/201), 67s | [sale 202](https://stub-puce.vercel.app/sale/202), 215s | [sale 203](https://stub-puce.vercel.app/sale/203), 81s | not tried | not tried | not tried | ok, 24s | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52678308252) |
| 2026-12-30 03:30 | [sale 192](https://stub-puce.vercel.app/sale/192), 37s | [sale 193](https://stub-puce.vercel.app/sale/193), 38s | [sale 194](https://stub-puce.vercel.app/sale/194), 49s | [sale 195](https://stub-puce.vercel.app/sale/195), 66s | [sale 196](https://stub-puce.vercel.app/sale/196), 275s | [sale 197](https://stub-puce.vercel.app/sale/197), 80s | not tried | not tried | not tried | ok, 24s | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52671390990) |
| 2026-12-29 23:57 | [sale 183](https://stub-puce.vercel.app/sale/183), 40s | [sale 184](https://stub-puce.vercel.app/sale/184), 39s | [sale 185](https://stub-puce.vercel.app/sale/185), 48s | [sale 186](https://stub-puce.vercel.app/sale/186), 67s | [sale 187](https://stub-puce.vercel.app/sale/187), 255s | [sale 188](https://stub-puce.vercel.app/sale/188), 79s | not tried | not tried | not tried | ok, 20s | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52641298696) |
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/24861a87b30dc55f1d633d6dd0af8e0202788d58784bbe684158aab9ededc913), 6.5s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/32d341af487ac561c9119716243e3de414f11b88c1aa3a3eb412a72f874eec55), 5.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/b926c9d5de540d4ef4676955e5cf974de14b4a8a7be7710376237141e86678c5), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/5e1ee5a6e44fb9777eb0003c05e35e767d8d79cbe77397c9155aaa08f54fbb5d), 4.9s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f1b165ffe8f23c919c36b0c92128c434d27c0282c5b44805a417a7a6a7a489b4), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/de4d4a97e9697c321a9d783bec67f3d2dc9bdde925ab761712b90abd95c44e73), 3.1s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/b2b5b18838923dc110684da1f8273dc94f26d5f2ff1f576f7221d987594caa09), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/0c5258c18629293c964381a9b98e669420695b4d821cce82c8bdeab8c5657c1a), 3.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/f81ba1f49d522167981193c8a140d20fd7ccbf0ad5a5d3031d459fa80b3d1975), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/2fb58e48105381ec54068427431bec35bbb6a374087a774306bf5bb029905d19), 10.0s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/93107ddef9bd79f56c2981d72426801b4c93ae341c99b4af4e91ad003a032d11), 5.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/91adc8ca56d302b8dfbe69774e402969367f1afc991d4679a4205c7dca29c135), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/48c6607b1f350655eafccae6bf9a51633dd980e09586869e53a9b011f0a5be5a), 4.6s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/81b9174bb301720c1f3d196255bb905c1c97da2378809d89ecb879c76e32e690), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4eb61a7dc225ca770ca70b8db9daab32b75600e4d262dcc32e98394d0c6fd999), 4.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d96ad7de2bbb261d59f0dc6878e37e9da727380a559f82bb3376a2b3c240042f), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/60a9f0c844d2156ab9b2b7580e1efacc7cf6084a8a1b6573e02981665c7849e5), 10.1s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x292f5fd7c6229201ac5928be96a06ea3fd5e049905ab2d96c0bbd8facf86dcdb), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/2bf81cba74b081af16eb25950dd62b37d364c126b032aeb5ddb62667dda11d97), 5.8s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/d052e4036ddd3b0e272c2182c60d6975ae3ac1e44c8ffd98b22bb403a87ed89d), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/7a9522260289290fb1cfb3cda869042725e28a875b48772569fa6875fed5739a), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/2c3bcda151371689fd9d4f43d793ee58c06d81c177b31501cbe413745f30f68a), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/b49da07378d08f529443d46f312873421216ddfd6433658e113d83cc3bdaa8f5), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/309bc1b14864c131f88153cb8f91523dbe2d2086eb5dfeec4bf7192c5c35b0af), 4.5s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/7490716860bd5d67339c95a87af58b2cf716b8ee93d071d97befd5ec2ad0750d), 4.6s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a65e6b0d8991cdc6906c6e98353a7ab272ac84f519fd433746f221b0d7e6ee1f), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c4ca101aba878008d9849384567feb9cf2f6de693a188606fd258f7a64d878bd), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/e2323d0807d0058e5da9d7e7cff22a1275339d754e78285d0a554966c5087b0a), 3.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/f06ade9f2fd5c87ed7acdb2ab55bae65aabaa6a9cc50265de9796c0f654f9b8d), 4.4s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e9a66175ff2fb45392636766cf6c4ceb3de0f0e83ad1d64e4ea39a510efaac85), 6.4s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/ec470b53a72ed80981aeb56a8e05efdd2efe7dc49f2d7b6aaa069125636340f6), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/2f8ffc53e8b5809251d08d1c0f0e6e737401348b42500c4a232c4ee072f786ec), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/21cea5b799ccbbfcc1b289b8b5fa9293b56d78d75030e8e2d6705055b0397091), 2.8s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/8ba779b67fcd881ad442dfc2bf0c83acc6d622d3a9cc580c2c3f39f8d89e5aef), 4.5s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/624ca1dcf745fb555d721bf57c3227076291bb81d90ed4cf9995a97614e46098), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/7b75ef8c311050fa4cc82f74d3fc044aef8f39d1310256a5514c624debc53b5b), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/2295905a7b227bd2382fe231eeb96853c93f90f99046252f154702ce0e25c331), 4.6s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/85bd5d65f3aa7aaac4e514ec29b733712664e50f998ecc211af1e39518760c49), 4.6s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/3c79d7aa6e892fc2361dcc7bb6d0223544154ad155fe128e80b1761fafab9373), 4.9s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/b446069376616672ee44d6752e9f5a96d4396dfe599d40ed01cea63bd1c9b714), 4.9s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/93512103fbd98886848ea68f2de5a55adbf21590082e97d52dc769633f996ce8), 6.4s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/e00404309e211ebea63abc21c47972ce0d492f75a697aa870ea2782b56df3fc0), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/4c54d4eded76c1a5268a60ae0231e0ee21ec500f85252e47506afa16de1767ea), 4.5s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/78d4d1c57a4e1726307c14d4d00c134b378e11e38ddadfcbc744e9b834152673), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/e9e24968f74be933206cf5d982d0945bc7adc8ead8e657432d561af18ca223f0), 4.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/b3814574a1fb37d0393363f033c57403a95784a547aa146a2da8b7af874914c7), 5.3s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/47dc0c8a1d1a70c4d28461d5fc26fa7d64ac1571c911ba2427d0c9f62d2259fe), 5.6s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/e8ef1af80cc636a917725b27f7957ba8f27fabfda527682801f4de49e9c49722), 0.1s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/1602ce106faff2a11254713894a14933c1149ae85a268c9907b55090ee6d79bf), 5.1s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/7325d7e1d7fcf61e549b0447e5fd367b767e0536bff6dca0e33f5584d3cdfeb1), 3.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/456be790a577a16678f420605e739f7de5329bd184c4ec91a9bc6e9d4ed2454c), 5.4s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f6bcea2bfb4c3cd2e653d6ab7fc47c610bc9d251d6c77d9b324f327b875e7513), 5.8s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/f384610fffc69b491843da386a560b98ff560683152553f0d10fc6360859e1a1), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/ceae0afd00002396296a13198f2b6e7d0f78df21b16e3614bfe7cf8c6da4fe54), 5.3s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/606cf170cc4637ea0e17832e1bc4713b1c2c8bb17c0187afdc3214c3372c9130), 3.5s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 268](https://stellar.expert/explorer/testnet/tx/2ce00934f155e6827aa61ac0eda250d11ea704b7e17ed5bc814466e015cf8330), 9.9s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/3d7b6dd9fa225ab0d51d94a933a1b9b23cbb8d158e53e7242765c613232f6fab), 5.3s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
