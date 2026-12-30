# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pool in one press, and puts money in that pool and takes it out.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**16 visits, 16 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 04:22 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 16 | 16 | 0 | 40s, slowest 44s |
| buy | 16 | 16 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 16 | 16 | 0 | 48s, slowest 49s |
| sell to another visitor | 4 | 4 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 4 | 4 | 0 | 250s, slowest 275s |
| sell to the pool in one press | 3 | 3 | 0 | 80s, slowest 81s |
| lend to the pool | 3 | 3 | 0 | 24s, slowest 24s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Lend | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 04:22 | [sale 198](https://stub-puce.vercel.app/sale/198), 40s | [sale 199](https://stub-puce.vercel.app/sale/199), 38s | [sale 200](https://stub-puce.vercel.app/sale/200), 48s | [sale 201](https://stub-puce.vercel.app/sale/201), 67s | [sale 202](https://stub-puce.vercel.app/sale/202), 215s | [sale 203](https://stub-puce.vercel.app/sale/203), 81s | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52678308252) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/83eb9e2ca5723c9acab97597f93cecd00ef977249efe435974ae92778c4925ce), 4.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/88b57eaf4884d8af2f5b4a7d39ab4e64cd74a5c36f57328fc0d3561c14183259), 0.1s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/7578eaa4d6a631b01aa4a4d0fe613ff0e1b20985e49d879e6052c15abb6b2b4c), 5.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/147a575687f93bad56a4ae8673eb59031ab8a8090cbbdccc929ea4781a8ae093), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/c62b661bcaa878b2a81148a7dfd0296a4a8204ba7ee74c91c0c84f3d550d6a5b), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/30902a5e8dcca0a651d593e04f2a5fc623a4b8a4500e12fc38445fe35cd57526), 4.0s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/c02d0826f4ac8ce73e2b662bdd9995238bbef501843ababe7cd0a82cb4edbdd5), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/d0a0efe6d4c0b2abca4967a1923aec9af1d43a7148986d4465687a9b7f739e2d), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/545d0abfa076ad8afc0d13de032be27ced190aebd8520b12487521f0bfae6b26), 4.1s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/ecbd1803631fef67395a5a4425a9ad2655e52b6278aa3af3061fb2c867c72b0e), 2.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/d0a80e34f3d59bf9e896423f77576b62222dfac1fc58e52a79f05e97533a6781), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/03e4ce3d32783a4063de0750c2cb3062a1573ed95669706b753a4e0263e97f6f), 4.9s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/f9e54241d6395936f3e70dfdee7c1531a86ddd608b8fccb5cece45e50b13bc06), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/1b8bbfc7250067ecbbf27ad22f8d8c156656d4469d11d325033926b882069c2a), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/eb940e0419396e144e349ef70c7cb840cece384442c80c716cf79f9d3bde8d31), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/92086a839aecdae17708c140b60bcb2ebc7bc8b19ef9d9dd6ea45f5779dbb0e1), 4.9s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/2502e27cdbdec2e491606e1f9f5f1a01b5aabc9e82e794fbb4b0db19a6978879), 3.6s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/28c3d80a3565a379b45b4c4d16635c40d8a547935390af464b74057ebaa94841), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xbb59633cf632e2a539f4e18346f1a68ede094d98ad6c1c339e62210eb73121b3), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/f632af317c1fb6c402ca4bc6627ab7eee99855353dad1699656840245eca8ff3), 5.6s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/6a6b09486dd3d6c5f6b487f24f3d568c245e9d5f230efd9cdc8922d45ff3ab0c), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/333d3ad3da3463977f7236b344df584b5e433aff46ca266ff507102d5179a212), 4.7s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/776efd2f2e18dfdc44f1838ba59874e5df3bd6784c054083c9d559907543dc5b), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/c95cdf2f7efd59fb6caf0ca41fd12d099bdd2e308fccc719663f529c32969aec), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/0e4a28a138aeb97e9d2222c3d9fd2b6fd3f7a115ddea746c561230ebfc44ab65), 4.9s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/2129011d524bdf40331e134fee041d6dc34422561e295c6bd8ff5b6dea79bf9a), 4.9s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/963e8b127b676f883a5aa0c2711bdf30044e0731c9c3135941ec8e9cdca0e173), 3.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/e3f8f575a835f4993b644a09399627e8cf741acf38e51ecf036ce02b7681c26a), 4.8s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/10c2805fb224e3c1173a257a848dd64b72572a8f3121465b0b6d73e86fccc069), 3.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/33c2584b0504f523fb3589c6b45b19ad72abeaa0b51893b431ba161e804bae93), 4.1s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/03da95e65837ac3210d19cc65f02ff0c58d495d82b459998c8330041fe4ea962), 1.4s
  - The test issuer approved your sale's own holding contract, 5.1s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/fe0b963ae44c6a37b73f71f66a37d80d94365422f5724921c96aa816656ecac1), 4.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/0389b7170fdca33a428bbb4d1f934440098ee6bbb6ae34ed6ee05a51298f0fca), 2.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/40249c54a6cf4daa12851377d0afa8a6143cb2df40be0fc5a05f1782a27af503), 5.6s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/5369dba4666ba7be435d6a1ee53128371ceaeeae79001a34625521f71fa400b6), 4.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/11f2dc670f9f87860e04fa85cbf522688a18546ae65d7b706b73d821f397878f), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/fff4bef5b571967f4b839e74c09a08a052fbab8011696fbbe1b7528240873598), 4.8s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/202a111c2b14244d4d36cec66dcd533e630d53134b36735c11ce602a8e9ba56f), 4.9s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
