# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pools in one press, and has the fund behind the main one pay 100%, 80% and
60% of what it said. It also puts money in a pool and takes it out.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**17 visits, 17 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 07:10 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 17 | 17 | 0 | 40s, slowest 44s |
| buy | 17 | 17 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 17 | 17 | 0 | 48s, slowest 49s |
| sell to another visitor | 5 | 5 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 5 | 5 | 0 | 255s, slowest 285s |
| sell to the pool in one press | 4 | 4 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 1 | 1 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 1 | 1 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 1 | 1 | 0 | 25s, slowest 25s |
| lend to the pool | 4 | 4 | 0 | 24s, slowest 25s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 07:10 | [sale 222](https://stub-puce.vercel.app/sale/222), 42s | [sale 223](https://stub-puce.vercel.app/sale/223), 38s | [sale 224](https://stub-puce.vercel.app/sale/224), 48s | [sale 225](https://stub-puce.vercel.app/sale/225), 67s | [sale 226](https://stub-puce.vercel.app/sale/226), 285s | [sale 229](https://stub-puce.vercel.app/sale/229), 80s | [sale 230](https://stub-puce.vercel.app/sale/230), 30s | [sale 231](https://stub-puce.vercel.app/sale/231), 30s | [sale 232](https://stub-puce.vercel.app/sale/232), 25s | ok, 25s | ok | [log](https://github.com/Non19614/stub/actions/runs/52700618729) |
| 2026-12-30 04:22 | [sale 198](https://stub-puce.vercel.app/sale/198), 40s | [sale 199](https://stub-puce.vercel.app/sale/199), 38s | [sale 200](https://stub-puce.vercel.app/sale/200), 48s | [sale 201](https://stub-puce.vercel.app/sale/201), 67s | [sale 202](https://stub-puce.vercel.app/sale/202), 215s | [sale 203](https://stub-puce.vercel.app/sale/203), 81s | not tried | not tried | not tried | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52678308252) |
| 2026-12-30 03:30 | [sale 192](https://stub-puce.vercel.app/sale/192), 37s | [sale 193](https://stub-puce.vercel.app/sale/193), 38s | [sale 194](https://stub-puce.vercel.app/sale/194), 49s | [sale 195](https://stub-puce.vercel.app/sale/195), 66s | [sale 196](https://stub-puce.vercel.app/sale/196), 275s | [sale 197](https://stub-puce.vercel.app/sale/197), 80s | not tried | not tried | not tried | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52671390990) |
| 2026-12-29 23:57 | [sale 183](https://stub-puce.vercel.app/sale/183), 40s | [sale 184](https://stub-puce.vercel.app/sale/184), 39s | [sale 185](https://stub-puce.vercel.app/sale/185), 48s | [sale 186](https://stub-puce.vercel.app/sale/186), 67s | [sale 187](https://stub-puce.vercel.app/sale/187), 255s | [sale 188](https://stub-puce.vercel.app/sale/188), 79s | not tried | not tried | not tried | ok, 20s | ok | [log](https://github.com/Non19614/stub/actions/runs/52641298696) |
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/65edcd9b8d14473583e6645e919167a7fa02a239271882dd2fc42622eb87c034), 3.1s
  - The test issuer approved your sale's own holding contract, 4.8s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/7593c5d7bd805043e48c1a24597e246b3b0aedd61ebcf49d404f2720e8892ef5), 4.6s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/fc8db94c2689f8c4604e506a9dd6051e177b3425d51df12151ae3ae4fdeecaf0), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/7eeb08750a23b232b70dde97e0c66151dd31ff4e117bfa2c3bb08274b52429b8), 4.9s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/150532ed38853de1feee645056cacdda742aef10e46e050dd44af34e6ecf723e), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/f67f5f9a80f0d430f9e4b4f1aad99ff2a758dc8d794b8ca7b344f0fc8037f948), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/ead36858380622d11ddbef9a62cd55f9014d49b0ab9847ae68c9c7125f98be53), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/721b93fe4a189e7715834a44f951991e8b9bfc5845d2f5c860975b72f9265bcd), 3.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/3f70b1be942ec2a25562dff44524fbd88f719da81ed0eb39cf3651d6493047e2), 3.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/81ab704098d2358dd3883e93a2edbb20633dc82202404a4b41ff26b72421a765), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b82a9715916e09e850637ab4364675c2d1c50ceaf6f1406b989d0b5b880e3fb7), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/1820168b4438c5fcb9d8719e514b1e26947c66485e08704711bcfb8dcb43e004), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/b91b7c0eafe36d7ade6db7f6bc1ed20b901ff39e6881941d3f004e38693d0578), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/7dc39e27495e09b56ec29e5dd45859dda7e599150018dfe1f5b681be6eb0e1c0), 4.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/509e6b43d68cd0b7270ea85f776d0e45cd7b98503024c43dfb7e6cb449b3c431), 4.6s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/67e63a70990d02ecbe4212e89580ca46faae23d34b5459ec31089261bceb4680), 3.0s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/ba5a9a3a707aadfd66876f7a2c5c7d9cdb637e234f3df4c4b0625316679b3030), 10.1s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x076e9ecdbe4774e98e16d16a2067f83fca812479bc8107653334d7a4e9387e6e), 0.7s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/a3533f6c7c5ea79dba114444b2904388279ad431dc16917f91b7060455314d16), 9.4s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/06c2f377297b1d1887c112f70184cf17c6f39de406c0c7ffdfdd91fd5f66e50d), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/0764e5c890ed004f4e509ed020aafa2cd68712b84580631a7214710f3f56f6a0), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/2f695eb70291c037eeda0c0fc2b794bb73b605e8eeea19f90f6f07633a6e1730), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/ad99c29cd361c66109d751081c937f6b14c102d79538d8f9f12abb65a5fb27d1), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/87921ab2447eb839147633aded5bd2954221bef9842dc5117a9d72e9b1daa29a), 4.5s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/25a337255baa36f69f04f05ad94a081163809f88ea40d4af457d1c2d45b12e68), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/89c48a18d80eb741b2da48143962a1df6acfbda8600a7bc9772e4936b86fc0a4), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/b8da1743794f1a809922be799d713ff8e84ac1170e95ae4ff90ffe751b0db953), 5.3s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/b679bba2ea756b89f5f3e12b3728f823146cd88a27994a2e8fd1497c1181ab0b), 2.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/bd8ca75a672e7eae60261eee1764301ff9613225013fd3b70b6a81cb483b197a), 4.5s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/d6e72e0e688e8e54c0adbf802d54e92be930a24eb14c251f6207209f2b88daeb), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/9815232ab02f74a698ef469d94071ba3dcc6b89a2ba8d044417968dfbca84114), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/50ff2861a7344b9923efbb7ec941b32ad4298f2d06b7237ddab91dd452eddc33), 4.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/d17c517adba656b93573b5eb194657df40c546344ef16ed541aedde0b93e3637), 2.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/b3570ddd3bf0d83a5a9e3a5ff20bdd60136d24a225c0e397e5876772df92e1b6), 4.6s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/091442dc11b8ffc9e04febe3a084e868b24fe34ff2be01495eb3e06fed6631d9), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/9eb8cd8bc070172b55bfcb47eaf69b926445c04b6fbfff53ff2c1f772588ce3c), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/916776b162b537e43c55eb283d81372b84267247aca96e08cc93df8a7b166233), 4.6s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/a0542f86e2bac963d506f2d544d879e3dd0b2b3f9312c710d8c32b24f6dd06bd), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/463807c6256b2791ee16dce1133d3b32636bbca922f9a7b28fab292a3d4cc6b5), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/70e1c77fce92e7fc628b2fcd7dadeb90173ac4e74f018efe00d66350efb1d01c), 4.4s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/461cc339c8d788806570bb0776a0aa893311d08947a977e23c5e6fcd697a4c57), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/826107256b380d6ed0f7bbd3d9b150445b7d5ad17ee746c8ddbeab13f7fab5b4), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/b83dcaedb2d7b8eeb7c5cb73b166b2d39bb30a5710a945a0109d5a06fe669836), 4.6s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a0a3949424b913f25f8a55a5201ca03882decf675631f072919fdfcb26901bf7), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/b9ecf9f297cc9067e2be294f576f08c63633a6148e08973a2aadaafcc71431ba), 4.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/1ce37182afceb85c7ab639d09615ed4e96c93165e3e5ab4ad3827810ddab2ebe), 4.5s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f86f2dd87bfad0490e8576c955551d3e1de04153c21c1a65e9c4b5dcf1279444), 6.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/776a4dd35839286bfc606ae517da222142d56f6a1fdf7a2546df1b79cc80dadf), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/c4ab0a1001cab90853d4dab565afa7029658cda91210b020347dbe0440d43477), 4.6s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/9f820fb8c6b6573c851fc2b17786f56ca00f7d5545797d51c3ea27aee9494376), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/bf972a90dce25e3763ad9676d13c6110c4e7ada183a89ca2f00ceb451e685a28), 4.6s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/fe3810f46567f14d309a10e209651e707b349c8f7824d2567c25f26887ebd7a2), 5.8s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/ac5f80f91dec394e89108b769fe341b0e50b139d1a21dc4666b9726d8733fcfe), 5.5s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/870e395f4580af1644acbdef3e6853839fcad6d4edc56a932d9f780f1d3785dd), 4.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/dd31b5a72d06d7a98c6f8b8e9f3e5f1a1b4a718cb95ed843b54542b6d1d934fd), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
