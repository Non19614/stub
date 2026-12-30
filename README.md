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

**22 visits, 22 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 14:51 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 22 | 22 | 0 | 40s, slowest 44s |
| buy | 22 | 22 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 22 | 22 | 0 | 48s, slowest 49s |
| sell to another visitor | 10 | 10 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 10 | 10 | 0 | 250s, slowest 285s |
| sell to the pool in one press | 9 | 9 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 6 | 6 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 6 | 6 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 6 | 6 | 0 | 25s, slowest 25s |
| lend to the pool | 9 | 9 | 0 | 24s, slowest 25s |
| open a pool for a new fund, and sell to it | 4 | 4 | 0 | 80s, slowest 80s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 14:51 | [sale 279](https://stub-puce.vercel.app/sale/279), 41s | [sale 280](https://stub-puce.vercel.app/sale/280), 38s | [sale 281](https://stub-puce.vercel.app/sale/281), 49s | [sale 282](https://stub-puce.vercel.app/sale/282), 67s | [sale 283](https://stub-puce.vercel.app/sale/283), 260s | [sale 284](https://stub-puce.vercel.app/sale/284), 80s | [sale 285](https://stub-puce.vercel.app/sale/285), 30s | [sale 286](https://stub-puce.vercel.app/sale/286), 30s | [sale 287](https://stub-puce.vercel.app/sale/287), 25s | ok, 24s | [sale 288](https://stub-puce.vercel.app/sale/288), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/52774120791) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6645c65f352e14fb457da8ad61cc02408b693d06d161ae29d57be4c2bc010722), 5.6s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/9bf2423bc0f8dd4dde9ad37f99f63dfe2758717cd5f952f5b13c888e2efe66a6), 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/a053164f8f2fe6ebd23f06e558c5af79bb20a30aeb5bb4de1348ff4407fa1072), 5.2s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/93d38de97a809b2ef1d80115673f3f0b01b86d69330e57ebc05787f7666dddb3), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/edd82cc80a5964eb5947be630ca0140c2596105e0cf2e3cdbdc7f08d788683fc), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/44996e7f141b73756e6c54d1ab0793567514776b5d8fdabec73cface5610246e), 5.2s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/2a7b44b451ca04e68154418e864abc1d0ab0e2e2250cee170233a7a7649bed83), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/eb21f93692b54d877b0eefaf2ef999f112c80843cb728f94e14588370a7865af), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/f03f99c96d63deeac8395f92f547768ee39a765114e88daf2d881a7bb3560552), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/e9187845cbe5d638cc2520bb77baf6be55c5c83ea639f4cca40b67590a295c9e), 3.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/568d629b780b5310acf8ba4987fc0c204f01ea5d849ec1409d4866902f69cbd3), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/8eb650994535dfe640f98acde87d175ae6a12c581939d887a2296368a712fc03), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c6fc6684a084ba878b1aa44b182b538f4c14b3f4bfcbc2efd4ad1af1f4ff6c78), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/cfabd69c410fd23ea7bef2a3781c84e952895d093dcaf7d6a1483d2331ab0aa3), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/efdc5ede214d8a9c17fee918f666a17d842a1c27c9ec32c1115629b8eaa28fbb), 4.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/5a108816e814a2098efc3416f98e22f7373eaf57cde5668e2ce4ec7199c391e9), 5.1s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/cb7df9c142aca2f078020aa274fb07b37158f2da99095931262a008b45b4cc1c), 3.4s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/a4247c33058f90e27868b13bd5b88ff2c18c76efaf50bb555323f8e5a2cdffbd), 10.6s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xd9e9af1f6bd88353ec4e22b253f90b50e683e1c62c9f8410f74984a20bee22b2), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/2f816137f5795021f1787fe2f47403bcf97d7ab316dda6264ca80940273f8c99), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/05153f329535548a1787fe1f6a3e675c5fed546ee914cf558db972a0704df81a), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/cfb94a2a466aadb5a14e6dcfd5df445dd170a4a8c9f7384533bf3e7ebad34bf5), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/93b8ce1447b07fa2a0ce9099a8cbc3dabef4d744e4c6ef168e2ae2a5b0cb8156), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/1edeb2d2cd1cc027485aa9127cd55c49218aa49b34615f1d797492ec3ecb9ba6), 4.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/19e0b0ee2ca202c218afc55499bbd609a86c3792ad27701438aaf9855dd16cc6), 5.1s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/da28c6ff5ce693e1780fc1da9017363edc5da4d80dfb34a4c743ed7654ab9594), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/71bf5344f0a0de740523aa0ef37f070932ca3879bd4e28fce217b5b6261947a7), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c9128ec30b2819ca283966b23e16dd308f66a75e66004a6561798c818e0d05ff), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/746e6fe40e553a518075d7677541a9d1b7a0fb931fdbd9a3f1ab2522ad39691e), 2.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/29453ae3e8d6d2f7fa72a73ce24d08b1c8af2897e53e278b252353b2860036ed), 4.4s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/55199c33afffce1a26fc2901edcf2ff93e93a968d94b2e1f66ba34ba2c8c9fff), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/cef2175069fe653fe6fcb27752bda50550f2d03f1cf2e02fb28d7f647cc9ec53), 0.2s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/510e1a9e098ec306912372ecb85551a133a3f4e271f2314659bbadaf3efe161b), 5.2s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/18ef6f0be846b6e0333c33aba10e9a1be8b87413e88a2681dc508eecec2d18b1), 3.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/01acb4fb506226fd9603fc6df52d6d6edde286cb75de83bb7a9e1a5ffa1806c5), 4.4s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/c816fd3131d729e7e9830d59041d04187dac70820fd2f29bda385d152b7cb508), 6.3s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/5fecc6cdc0ce1fd54e5cba9021d2d34fb03057347e81c67de760dec2133711fc), 0.1s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/e7503aa14f68aefdc9cafa8c3f04358f6b2cb9e6580ad630595938816c0d0b32), 5.2s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/7f062310072a289409e40718d078aba39725404b69c4b0382de1045dd1e830a5), 4.6s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/4c39b36e3db2a38fe6dff79ea21ee70db33948036af307b72563a4e7dbe6de21), 4.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/b63bf2daaafbb1de963bc0ae6e90a9919d82f831cbcd79fb945d962a88cc65af), 5.1s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ae24f528a290c237145c5c97bc8927c48e0d6ae930788b4c03f6adcfdf75c275), 1.9s
  - The test issuer approved your sale's own holding contract, 4.6s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/1389a57ed2b08409bfb7204e1e885a824f118a8d1bee13fed4f6d2cc77b7e370), 5.2s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/462f5621584fb4b6af675b68828746121bbe4b49897ea6fdbdfedd8259c3dee3), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/d236d9dc898c42aae9d9e6b9e8a4220bc83045a9c915d58db4086c2d2e3250cb), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/2e5c3458eedc826d185cc8c5885a0241c4faaabccbda8a9150ae6937cf25f325), 4.4s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/b7ca09d066bb92847656148c2204c75e6875aedae568ff3928e3bcb94e42c421), 6.3s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/611160502e8710da2d3ac3ade64b93111ed4587246b753ca05c6c6672c65e167), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/918d9c85ccd81716ee60d167a373a2ca39707fd35b8d28fc1695f7ea577b5acb), 4.5s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/a35cad7d86019c586e8c596f2d96ed0c6e51c05e9e097a831253731a8663306b), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/8a0794fba0f5f2d10887b9e71f500f20151562eeff3d8be8e38d5d0bd19f9359), 5.3s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/a9004421ff0597da8b9b4efb44148d4fc63a91b59bae24add4c34f05ac162e4d), 6.2s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/9748e4339c024880e8cd87cc4b167f804462875cff162db32a598926313de5ac), 4.6s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/75f22576923b37fe1043d9a6ae08dc2d1e2d5684d37f9ea29cec29bc3bf62cd3), 5.2s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/b2f92f987cff1f62dcfa129f448cd9cee476a7b44e0db34b10cb4e3199fe35a1), 4.4s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 288](https://stellar.expert/explorer/testnet/tx/19666dc7118d1c5d89ea8ea5d527657558c93a13234db7c97bfd41d82c01d51b), 10.5s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/446c33098ef561f4fb7b0884b430ad6d0020fad22490114ed784fe61e570ad1d), 5.2s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
