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

**21 visits, 21 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 14:37 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 21 | 21 | 0 | 40s, slowest 44s |
| buy | 21 | 21 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 21 | 21 | 0 | 48s, slowest 49s |
| sell to another visitor | 9 | 9 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 9 | 9 | 0 | 244s, slowest 285s |
| sell to the pool in one press | 8 | 8 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 5 | 5 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 5 | 5 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 5 | 5 | 0 | 25s, slowest 25s |
| lend to the pool | 8 | 8 | 0 | 24s, slowest 25s |
| open a pool for a new fund, and sell to it | 3 | 3 | 0 | 80s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 14:37 | [sale 269](https://stub-puce.vercel.app/sale/269), 40s | [sale 270](https://stub-puce.vercel.app/sale/270), 38s | [sale 271](https://stub-puce.vercel.app/sale/271), 48s | [sale 272](https://stub-puce.vercel.app/sale/272), 67s | [sale 273](https://stub-puce.vercel.app/sale/273), 210s | [sale 274](https://stub-puce.vercel.app/sale/274), 80s | [sale 275](https://stub-puce.vercel.app/sale/275), 30s | [sale 276](https://stub-puce.vercel.app/sale/276), 30s | [sale 277](https://stub-puce.vercel.app/sale/277), 25s | ok, 24s | [sale 278](https://stub-puce.vercel.app/sale/278), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52771629831) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f8664bf52be480e5ef9cf993de6a1dba0b4f1c8039a1ef6c404a39bfc6fee5fd), 4.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/e5398e0c63c01fa45543394f48b6d56b3345f17d133faf1d09bf9d688cce4ef6), 0.4s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/037f19bfb791a6c47262a6b0161ee2bea64e768faf81c9dd3a9450115d19597a), 4.9s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/5c1c713c02494838f50a703008ae3e227ce7973393a6ad1433a27e6481a41a39), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/1c53bdfc299a024710e3ad0ffa7cdc66d4c88741c51741915936f2f0f39ae1bc), 4.6s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/32f8f759e3957636ce479ff66d56d1884fc7318088183293d5b1e9229cb4bf4f), 4.8s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/aef6cc50e51f0539042cf153a50b92d4b831f23b5a432bf35a58239615b0cf17), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/d81e8c84b31762d336be82a81f71dd4ada43f2234d24c2f2acadd1e8e8087724), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/e6fff31d6782b322c7001de1ec56f7771b93af264c5199d510d53f7b2dc68568), 4.1s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/210c14b4971a089780b5168aa0117f4ed13c0228d2e9134f52a6699698dcfcba), 2.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/09cc5a4e17ae31e6b3a8eeba1c2afd9e125cab3bd3f8257db6c5140e1d5196c0), 10.6s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/adedc52c423300ad128cdd1808f15b8782f576b015420f86220318dd17b7f080), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/a325a8221ad893c4002c8415571ab0826db16248ce8e70fd7798afd13538e7f3), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/61bdef18a7c3ed21235fb50bdcd7dd482e985b93cea30bf2df88541190e02ee0), 4.9s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/fbfc7af47b9f7672866355a0d1aa374a260f6673d90838f31758c87ead626792), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/04bb4c5e12979d580207d18e2197c6226903332ee0fd10a80f7465f7c5d52127), 4.9s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/2f5e2e6a6a26c4a896e1262d2652b349b5db3443beed45d097443cf0dbe9bbb9), 2.9s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/f20b1b2a21370f87ff7b74f71cc0fed10bd0eb6a7bec53bb094a0c28198eb2bb), 9.6s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xa4321c24463b66973c30ead7a962415bb877ed4f10f8437442d003b46f5e377f), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/66a72969b9a3e991815a17ddae03d8922b512e90b44360c319b53306953e9dbd), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/af1deebf2830073325fb3c3849f779e2a38edd00dd0cb6eef1b6a723d4904467), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c2b502035b07a3dd868375fa4f86f5eeb9f5b95b154049dd207ca9bce0ca2a51), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/15adc482bd4073de0e367522161dd22572c182f07f7bbafd434e77071340fcc6), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/a1b0c1a96937cef911940466bea9f2e701ad15bbc270f756d684cc6ff0b8fe6e), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4f8a4d235f9374791e7e09e236c0af5ea6892a4eec7d95d82f6b50446b8f9344), 4.9s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/9c58d8ec6e9d6d05729286719ce3bb6db8518fb766c6c47435bd8aa4d51afe1f), 4.9s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/0d32832305c46633fba0d4ebce48eaa1282e94b226218b8ff3ec01000b18304b), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/b20f2bf16838bde7cb9124f9c72875291388e3c1d2814048f87806d7b27f88ae), 4.9s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/e07f0df662eb0fd16893a7559b5eac629db89fa5b7011655c0d2d768449ccada), 3.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2946cbb51b169e821d870f97dbbcd422a925a77a9f75eee9ce0a9760593861ad), 2.5s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/706c6551340a6325d68238960ef5ed347f98a74002e6ae84a10230c6537a348f), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/ea296ad807f2ccd0cde17ffc4c48d4e55abee79ce87fb65dbcb79172c0f7d599), 0.3s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/5a6818eccb6b7ff92ae823a3acae797eafd528f8b39cb5b50ce4f049800bc8f2), 5.0s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/cabbed2f3636ce93e9f36b11b7e677540d2421f3ad1545c7aa413eb5dd19cf9e), 2.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/d1faf94bd914e727dadc43518399635db4ba68c2173f38a704274f06c15df6b0), 4.9s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6c68464914744513e91bc8288df0ce9c3972fc477f9d73567aaeda08e417181f), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/4208601b355ec407b7a5fe8cdb7b6beab42f5780711dc87194581d16707adee1), 0.3s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/015d030b19adf167aa451dd8a91f09fa01835cca219d06619ccdc1c1f8537c54), 5.0s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/cf004075e4b849faed86e5a5a1c95fd170b5cde61faa4175e8f43401176268ec), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/2c21510a3a5471a0887089ac7822fe10ffb3be7c57948ca412c79324a32d133a), 5.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/7aa23c1ae2914f56625cd1f48bf45f8510e8e2b10802f5da9dd34dbf00d7b2fd), 4.9s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/303b0a1fc7173df66ec7385aab4acef3cdd9b082b4a249f9fba271c2d9604c16), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/7c11d5a0d2a9c8a89fde3d66ec7b43eca12e75aa463cefeb84c889228c5e5cd4), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/ae9fc8c6ccf3b830b7049bae02577aa75b88b8564bf549ff17f9ae26fa8787f7), 5.1s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/795187fef456a79ef949ab4f55b6ffc61b449e859019772074722f47b0bbe978), 3.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/c3773a8b9d1dab7490f15a31b68af52c55d37682a25a1274c505e44e3930d7b1), 5.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/3f2d17c78bd57f89e9938bf93fc79607cb1622a150638ff13698ce9b414f07f8), 4.9s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e35d079736c55f370521bfc7be564419d38311615dae211db295022e6c9406c7), 6.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/0253baef3a3ed66babfa4059122d940130c21cd4a1cab8eb6b2a6a01bd6a718d), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/eda0b64faa4fa83e3aa7eee4b9d4fe014c1d84a6ac8ee5ec6166bd02aa7a7d21), 5.1s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/91e33ffc1cbbb2fd1c0288eeec44563a6108f3515c828c77208c84c380cf2cf1), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/33e6d731666c4f60f74e145eef4aee762a06a437b23adb4897c795a18f9cbdb2), 5.0s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/91da64e181801ae5f85a64d3bbec95df936522db93f059c993304cd6975d1a13), 6.0s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/4361883efef7e43d6413b1638f755660b8431a74b9c4fd1c16876189ac9bb56c), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/67f00a2213c409b6af1df439ccc6c95c4ae354c46ac4a30d9a51c91becf12922), 4.8s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/05548b88d1e680d6f2d10b0b6c21da868aece3e390e2940e8b0b74585c40ff42), 4.1s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 278](https://stellar.expert/explorer/testnet/tx/4ef8a91c38f869be91d846a75e7402e0e144abf9d08c14595e4601e31998f749), 9.5s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/a488f357b8d1594508695c151830c827237d7d7013b23e183987a1b27148cc1c), 4.9s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
