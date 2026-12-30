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

**19 visits, 19 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 12:32 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 19 | 19 | 0 | 40s, slowest 44s |
| buy | 19 | 19 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 19 | 19 | 0 | 48s, slowest 49s |
| sell to another visitor | 7 | 7 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 7 | 7 | 0 | 255s, slowest 285s |
| sell to the pool in one press | 6 | 6 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 3 | 3 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 3 | 3 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 3 | 3 | 0 | 25s, slowest 25s |
| lend to the pool | 6 | 6 | 0 | 24s, slowest 25s |
| open a pool for a new fund, and sell to it | 1 | 1 | 0 | 75s, slowest 75s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/c3ab5c32e868d6266ce49d94013c077d528ffa07e0d29daf83d71fb4c035faae), 3.7s
  - The test issuer approved your sale's own holding contract, 4.9s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/a74be3e96da4f353006e11501af1359eca3a045d94f0628e429a6d427e7955f6), 5.1s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/838e024baa3cbc9abf7e287870190975dc88630ad37457cb816cbf9dce606b87), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/686f21918d9ab5e6a7ec3ca1aace29c29890db9f73e19faa58e3145f3d6bfbe3), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/1ae3efddc7fe11300dfd1d24db8dfa4492ca47ef7b097f335043d4e3c306ffbc), 5.2s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/0285f33ea48a49bf10a9f4a8abcce9afa80a88cf685bad4a9087bfa45a78fe73), 3.7s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/ca2068bafc24caef47e101b40fefa86d138d61cf5c67d4fbc07fc0c09a798570), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/33b7b93af1bc99f790f5b32af3e79356a9306fe76d535796ec1a5162dcac6df7), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/3e93958355b81e0320808fd28ac540ca6f1185a3258ce98f11155be3193b0e48), 3.4s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/81b89accb54986d1e6a9e88162d61e32586f847ad621556f7af74b4f42847ee1), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/0751af708bb41a7e793070e171908b26521634ffb35d42debb1654de77f38321), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/e646e3fb215bcb6952089a5378cb428d5c26de6330b36eeca3a45e050ab48cb9), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/776d800554e93c26afd71102e46c85cf835900b217abfbd200428dccf27d99eb), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/e9c4cc782d46760b4042f3d2956edd2b917a57ec6eece7542c28e26715bfa831), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2eaf3367fa161ebb266b1fc2dcf921dda1ff9c82d8adb7a97f091834ebee93bb), 5.1s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/ff8861abc81a1f713be00783cc3196af594e1c153cc65112cbfd36bd8aa3207a), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/493eb9a21912fe9487a603641cff066109c392783f95ce00e026dc1530921f4f), 10.6s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x169191f6918897268540486005724def1fc4a9f0ab96910cc2ce80d5e8b3d5e4), 0.7s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/58b126ef72edec8f9ca2eb37003a37c39f113f8c4415e60f3b9e300e248e8020), 9.0s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/5ce89fb082a86c4c2aa1cb7e7589bdd712c6f23120ed83fd4325ae2cf6e2b87d), 5.1s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c737fee1b9574889857389495332cdba663e4adddfcb4e91bb76d7c6e0c31310), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/0121bc6da6af558ccdff51198e2507b9e662886a4e5df5f2c14072263bb8f483), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/4b599a1adc457515836bfd704fe353233c3b0824b3cf3f966ce4fc28cfdd2617), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3f6286ad3fd05f372131e10641952275f3e4a5583de5cf84b569b40708f9eddc), 4.3s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/8e8eb5d6a9bf48fcf1460c08487c773febacc49aae50d3da2b7299dd46675da2), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d97c0a502457ff1ab66fdc093c988b8b36d033a90bb6746722bcf0461a9c0e7b), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/a4f3cfb708918524ef39cf128977098d2895bcb6e65433cb994a3c2a4aec28d6), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/5bc9fc4b373ee4117e4d8f9de0fc7baa32c267d9a92a6113a208203b4fb6af44), 3.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/77bc40c18b457fee36cb8a3ddb1777b6c8821ed6221d22c66b8771e5e188a862), 3.6s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/eb80bcbf8df575ade13a97506b0a78c822125a22c3fff1b2d5b34bdeb3cf1f4b), 6.3s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/e0aa725e5566acaa2fb21fafc3a6d9eb0af0e0cac251a6e923039521f5d9d7e4), 5.2s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/a8c5ccb9c4fd373e096909a24b07eeaacac3e78d9bb445c4f93b9a3b22bbfe07), 3.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/c028b5f6e430d2ff94993e1aa7a3363c364c7737ec55b8464ca827f5ded5213a), 5.1s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/1a7703ac7a798923213729f0b584d1a523c4f87aa1894cb99167f62776229dd4), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/849c82acd4c71f6f4617fca3862f69b1d3890c0d6de5215056dc78d5838cb93c), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/ec92ec869288035bc6c23f9bc5f300c4b43f0b92fb3b39557777099bcfd8533c), 5.1s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/c7692bef6429d06f857b73e1f88bb742a3ebd92d933dd899d68ae078ce64119b), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/fa605ba01d541c96c0dcd00db95210c8dcef693db7a9db30b4d9fcd435217409), 5.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/9e5889eaea8154ff3efdddebc0e46150a7b720ed6cd0778c4ce813f23e1766a3), 5.1s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/987d716ad5f5fa78f355ebc57306fe6138b007b7fcf06d56926fbac8c96bea69), 1.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/9c55e4d9d9f95170c3491dcfae0fa4f1976ea88fdd8f105e4ee0c62b65050cff), 0.1s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/d675f9b3a9f4487e7c22d0148ac0dee467da8378253a7446ca7195ab42939bd0), 5.1s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/31decec4e635224efe38d741c54e390f224b33f88fb031ee7ce495743c8ff09c), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/4cc00b53ce7cc6ef44c87e6cffebd2968263ec88e140b07dc7adc9375f323fe4), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/a689abb176cbfe392eebc3ac6bffd9853ef330feeb6d73487f575d1a8b6fcac9), 4.4s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/0781baa8a843eaeade15231bc3c20da0b98a16398538dfa26f1298df780c2b8a), 1.9s
  - The test issuer approved your sale's own holding contract, 1.7s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/d2124802e2e82414998ca8134ba78fcd9e259df9be511466f874008ed5be03b3), 3.0s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/579dc38690da4a1431c6a4f91ffa1f3965c929e670eabcf575f0f262b3b527cf), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/073bd5207d84820a5675a24448c12cf7d67e3d06f5c1aa4a6a4ffbc44618c73a), 5.1s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/013407bd38fe28836052caedf7c6786ebd96890601a6f044dd7136099dc29ec5), 6.2s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/bf761d32fd9e36c899fe4413f616a62b4da98137c7e06d92e818dafa991533fa), 5.2s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/6525e23206e3990cd60beba9f221247db7f97cd1e62d9c36cd177573e7137cb7), 4.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/1bbf20ade8fe2917c37970d5958ea4d3a9a8ed334affffb97182ad464c0413a4), 4.4s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 254](https://stellar.expert/explorer/testnet/tx/ba32827afff423c7902215636aa693477005e75da70d8b4bd950b08e9f83b47c), 10.4s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/08995849687298679ce51900e6444026a13dd4341144fd6517b241bda90ac3b6), 5.1s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
