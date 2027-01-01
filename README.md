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

**31 visits, 30 without any fault, 1 with one.** First 2026-12-25 14:23, last 2027-01-01 19:05 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 31 | 31 | 0 | 41s, slowest 44s |
| buy | 31 | 31 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 31 | 30 | 1 | 48s, slowest 49s |
| sell to another visitor | 19 | 19 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 19 | 19 | 0 | 235s, slowest 285s |
| sell to the pool in one press | 18 | 18 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 15 | 15 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 15 | 15 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 15 | 15 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 9 | 9 | 0 | 30s, slowest 30s |
| lend to the pool | 18 | 18 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 9 | 9 | 0 | 25s, slowest 26s |
| open a pool for a new fund, and sell to it | 13 | 13 | 0 | 79s, slowest 80s |

## Every fault

### 2026-12-31 08:39 UTC

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/5c4893af3de979f4e55c7f7d4a9d1d92651e77ec1e1a4bc5f36848fb7675f4f2), 6.1s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/009f2a46a35d70487c9201f2a38dce3f7287fedadbb6811f55d7e094ddc66e78), 0.2s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/061be1fe08c52015de592a17e55a5857d332e9848391d655e16fc02c5a87d775), 5.4s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/511dcb522231d4f4f6f9ced5517e47b7d3769cc8e7477f63def048d3bb51001c), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/499e420b56f20db5a7c2adb4232bfc2e6476a48706d9d1ad581b2d789fe2d53c), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/153a8c005787912784c6db1e68e2023384576b79cb660a3bf9a98f5a41004767), 4.6s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/8f61f0599e7862f36bf4a248e19e6f04aa778743c3d1e82d78bdd436009c6d8e), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/d06a5358e32f4564d02060a515decd6837004bd31de6da8bd7bb0f02ac0a8364), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/b2d2f6c50fe25ed0900274647f5dadcb25029dd8291191100316dc7b27847507), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/48c8778d6b8e7602300800601e27e703703641c8a516808d90879f9985e44b88), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/433826c39773e03dbc59af1d47beb9d2f79b68232868ba8e044c7cf0f703df38), 10.4s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/41afd04b76d9bd178cd93c7ec7ee359ae554ee8de31056544f9fd2106d0e9ae9), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/f8892168713af2f3a14dd8ba4624d96102412a099507c95cc9c31a95a48cb1c6), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/81fdf30d0c70da8331c4f0595d57eb81f5c9760f6339fca61e2641825120cc76), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/8222d31ceb2480c00965cb9e64e91f553dc01b3c159217b1f0f914f9d3ae5f37), 5.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/dfd595a8949ad4762eb28c78bfc617bf747d417e9979efd2782d6afdf80eccfb), 4.5s
- **buy with USDC from Arc**: **FAILED**, after "Bid 0.08 USDC from Arc", the page said: Circle has not confirmed it yet. Nothing is lost. Please try again.
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/69136f15399d66294bb80ead2f7127312951ac5b546688842a17dea2682bc4b0), 2.4s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/0ab6083ae2c345102a6a2f02e3c825a28a59f25fd61aa149e6c80c73209e343f), 9.8s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x2d3e931bfbdb99404b25f83d7e4204cfec283341b97aa1a1fee08b3fbfb9f7a8), 4.4s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/790ac5717ae170db4c6a9eb8e4c8df00b7e5ec2d3ea4a2dd539e435baf173969), 5.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/75fb9056dac4a7ff7ca2a40eede92c4062a2887e6d3bcd19efd065d468d183ba), 3.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/b099afc5e218a19768f485a167490436dbb0cdda84b8db8ba1105d40f644e3e4), 5.5s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/7e30ab26b5447fd27636b94e2e888f449af31cebefe93af045632627bb383a97), 2.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3d7e744803d5e2daecb205353bcd5041cbe934491379d8667769fcad2ccbb56f), 2.8s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/33b70badc49f2a6d69ce4a572f951c01eaf7019efed003cab0c678312b7517f4), 5.7s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/4f043af06422f70f8ac433b2693cd1d48a5901c287494708dfe6308812de87fc), 4.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/33a238350e92be7d42ec959267cf0184410cd924be01d7ea0bde2659e0bc757a), 3.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/f832b2889ee75376d9aaa1c904b4f927eb3c8123570a20332b7e866cd2dbc399), 5.5s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e5b33c893b2470e31f078de06a96959ad7dea20c0f532ac8e4a01f998f62aa8b), 5.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/2307a4b4560171f2d3ff1dde7da9fe1a4eb4d06a90cb9050f1a7134fc13b94b6), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/834b9099e181f98274b5384988c12c4113bd555e1415b1526365d858eae7ee8f), 5.5s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/c6172aa0c0a8f7c7ccdf074fc5271c8c7ee3b0b775e6a440f713512949af97d0), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/8ba6395834142c5fa1e39c5f20200635eada984bab9bdcb2db7cbb2fac604dad), 4.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/5ae8050af1a2e1c195ba9529f76b43fbc1b164df09f0ec47b12e87540af5b4be), 4.6s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/2c721847cd783a980c9893e0003ba5d30561a16e5c4a8ab46daa383aecd0b964), 5.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/005a829e3049fba16caeda1aba41c2d87d1adb15536553401cdb0c4273f60696), 0.5s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/890e99ff051496179d70e6c14c854c122cfdb9b831f279828bcd672e3bb33bc8), 4.7s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/f3ee319cc1342369c8d11e7ac16c0550ac6202b53edab6b3e3754b49545e3c39), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/265efbc542b21aed323f5533849b2ba1f75275d66ba3d7b309c0314c921dbcb2), 5.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/fb9c965da60dad6ada10a017d2271838919d5d56bde4acec43c4d20e2704a26a), 4.6s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6e75944a4ac3e2021e43843e84267c463641a7ff847d591cd6f726759e764df7), 5.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/9121b75f415a7a58cb81d71f09ef12bdd01702a1f0f017bdb30b21177ea420a4), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/53988c37bb6b3936718f0ea2c98c5e958cc3d0bc4867a7edb56b54f6ea95e8bb), 5.4s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/7c361333d6c4c74b27a9e682ffb712308108a1fde2ddfb9adde3ad9bae3bdcdd), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/a9d9e09de1596c3daec660cf4f9396827c159c8e5086e44e14d7c5efd27d41ea), 4.7s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6b2331d95d761a10a6dc2b26d3bd8b40f143d74c89b4393258a4d8aea5e64bd6), 5.7s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/d5b005a1897fac55275f7ec8a7f8621680c85cd34ede82cdfe80cb8144cfc832), 4.7s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/b6d427b1477c636f5368873873ce7e8af26561c6cbbdec48f6eaa5a9cb1667b7), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/3480511978dbc6e387312cce93d04afc6ec7dbb85d8c9415d481915bfc449fa8), 4.9s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/b68f04664614fde923bebe727b6fa4cb8e1e67ff61d54e23daccd5376745b024), 4.6s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f69ff540a75c466f5e85e6fabbf8d7c16cc74f8348c691974fc4532070ff5454), 5.7s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/e8b7ac9dc4b2c38cb9fe8a4515fcfa0b43c7fcdf2ebe175095662f6bb5c0fe36), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/c304e3a68439d2f4de0cbe35a6aa5291ad06d22b4d9b88734a311f8010be9534), 4.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/3389e83ef6d4939b9aed74a0eb412c88047604946ee97ab04631d10b6a62944a), 4.5s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/7e0ca5473438bf20fde2cc661b8dea7ef0b99e380a9fb4b2ca6d52f717fc6106), 5.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/067c3137b59657a6f1f775f51c3fc5a451d78d25a1065fe23a1b1cc42fbb018d), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/3b5600edcfb6f1ebccb65e5d3d1c4a2c59ae110196e39b492edb60073c1823fa), 5.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/2c6b421724d94c87919b0c45287b95e1e2a1a0fd996152290a794fe7fe697342), 4.8s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 370](https://stellar.expert/explorer/testnet/tx/9bfef5d98566b0ba9024ec2536d280bc959b3e69d6e042abcf11b40d098abda8), 10.1s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/49ead8517849769b5a7ee3ccbdfac98acd9bb6a525249a7d7a3ce3db54630e0e), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

[the job's log](https://github.com/Non19614/stub/actions/runs/52932924979)

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | The 60% pool | Lend | Lend at 60% | A new fund | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027-01-01 19:05 | [sale 420](https://stub-puce.vercel.app/sale/420), 44s | [sale 421](https://stub-puce.vercel.app/sale/421), 38s | [sale 422](https://stub-puce.vercel.app/sale/422), 48s | [sale 423](https://stub-puce.vercel.app/sale/423), 67s | [sale 424](https://stub-puce.vercel.app/sale/424), 225s | [sale 425](https://stub-puce.vercel.app/sale/425), 80s | [sale 426](https://stub-puce.vercel.app/sale/426), 30s | [sale 427](https://stub-puce.vercel.app/sale/427), 30s | [sale 428](https://stub-puce.vercel.app/sale/428), 25s | [sale 429](https://stub-puce.vercel.app/sale/429), 29s | ok, 25s | ok, 25s | [sale 430](https://stub-puce.vercel.app/sale/430), 79s | ok | [log](https://github.com/Non19614/stub/actions/runs/53185116157) |
| 2027-01-01 11:39 | [sale 407](https://stub-puce.vercel.app/sale/407), 42s | [sale 408](https://stub-puce.vercel.app/sale/408), 39s | [sale 409](https://stub-puce.vercel.app/sale/409), 48s | [sale 410](https://stub-puce.vercel.app/sale/410), 67s | [sale 411](https://stub-puce.vercel.app/sale/411), 270s | [sale 412](https://stub-puce.vercel.app/sale/412), 80s | [sale 413](https://stub-puce.vercel.app/sale/413), 30s | [sale 414](https://stub-puce.vercel.app/sale/414), 29s | [sale 415](https://stub-puce.vercel.app/sale/415), 25s | [sale 416](https://stub-puce.vercel.app/sale/416), 30s | ok, 25s | ok, 20s | [sale 417](https://stub-puce.vercel.app/sale/417), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/53133169403) |
| 2026-12-31 22:38 | [sale 384](https://stub-puce.vercel.app/sale/384), 39s | [sale 385](https://stub-puce.vercel.app/sale/385), 38s | [sale 386](https://stub-puce.vercel.app/sale/386), 48s | [sale 387](https://stub-puce.vercel.app/sale/387), 67s | [sale 388](https://stub-puce.vercel.app/sale/388), 215s | [sale 389](https://stub-puce.vercel.app/sale/389), 80s | [sale 390](https://stub-puce.vercel.app/sale/390), 29s | [sale 391](https://stub-puce.vercel.app/sale/391), 25s | [sale 392](https://stub-puce.vercel.app/sale/392), 25s | [sale 393](https://stub-puce.vercel.app/sale/393), 30s | ok, 24s | ok, 25s | [sale 394](https://stub-puce.vercel.app/sale/394), 79s | ok | [log](https://github.com/Non19614/stub/actions/runs/53049707766) |
| 2026-12-31 16:49 | [sale 373](https://stub-puce.vercel.app/sale/373), 42s | [sale 374](https://stub-puce.vercel.app/sale/374), 39s | [sale 375](https://stub-puce.vercel.app/sale/375), 48s | [sale 376](https://stub-puce.vercel.app/sale/376), 67s | [sale 377](https://stub-puce.vercel.app/sale/377), 280s | [sale 378](https://stub-puce.vercel.app/sale/378), 80s | [sale 379](https://stub-puce.vercel.app/sale/379), 29s | [sale 380](https://stub-puce.vercel.app/sale/380), 25s | [sale 381](https://stub-puce.vercel.app/sale/381), 20s | [sale 382](https://stub-puce.vercel.app/sale/382), 30s | ok, 25s | ok, 20s | [sale 383](https://stub-puce.vercel.app/sale/383), 75s | ok | [log](https://github.com/Non19614/stub/actions/runs/53002752792) |
| 2026-12-31 08:39 | [sale 359](https://stub-puce.vercel.app/sale/359), 41s | [sale 360](https://stub-puce.vercel.app/sale/360), 38s | **FAILED** | [sale 363](https://stub-puce.vercel.app/sale/363), 82s | [sale 364](https://stub-puce.vercel.app/sale/364), 235s | [sale 365](https://stub-puce.vercel.app/sale/365), 80s | [sale 366](https://stub-puce.vercel.app/sale/366), 29s | [sale 367](https://stub-puce.vercel.app/sale/367), 30s | [sale 368](https://stub-puce.vercel.app/sale/368), 25s | [sale 369](https://stub-puce.vercel.app/sale/369), 29s | ok, 24s | ok, 26s | [sale 370](https://stub-puce.vercel.app/sale/370), 79s | ok | [log](https://github.com/Non19614/stub/actions/runs/52932924979) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/5d4bd6b4ce0855d0a2986c9be7a71038c8e3b65f4ccc28d992ad42c33237b553), 3.2s
  - The test issuer approved your sale's own holding contract, 5.3s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/a627f86622674ce4f065c4060d13809fcfe353ffcfbb9e9ba295c32de28df841), 4.9s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/9ff089a0c76085ab749219f4a767221ccdced552697dfebfb6ff5cf89cd214a6), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/2517d4b4d9cf83e214e8cb2121f8b67723d8c4c7b5750561d1e2ae5ec35f63db), 4.6s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/5f058e99504831a4ce28c7e8c66edea58b8c49ff891876a677cc86f803c24934), 4.8s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/3f6e2f1bf304d204d72418b104879509e6e80ebdae3daeb706f1b5d94746a731), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/8f837ead59914320e9c0cf75dd7b37fcb4b854abe641ff9f77454869fae7bd08), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/38cd501c82956b60ba0dea5e03bb73a1541c19746b1956fc4b3979a08bc0a7d9), 4.1s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/46343adf315656264af0465f5036736aa440aa80fc93732880082c28f6ef767d), 2.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/84272d71220bdf273dba85aa8316a2493407dc274704e5c70b3d773958d78a62), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/344e75cdf11b34be184362a3accc756e80f8ebf2a8aab4b3a940a5d3eadbd826), 4.9s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6f1cfe3ae2214cc8fefbb739e6327fa49e097f4c2be7e9e27cbcf865c354d644), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a1a392b2c34e6328cecaa387dc79c5d76b97ff8e0af68473ca2b2f6ebc6de97d), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/358a172e0bf16d752b2fe6d9983589c67069dda201e1d419fcf6c679372e0e3e), 5.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/dd01d98cf1da1b341e22c488de7dbe9dfe1015099340179ea81fb05759037aaf), 4.8s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d493317df40ba791d4f48ca979d81d3ad0a0b27ccf164a65d2d8268ac3161724), 2.8s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/a519497f86433d9dcbae8c2cd3c47833194d3b0edc287a5dcf0fc9fae0e477d3), 9.8s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x17a87a918199816c9cc8bfbfc54cce68cdaff329e55ddc60311771add46290f5), 0.6s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/737ae27392a4b6c72cc2743f1686bf9dccea14436c4c2412da29912c082fefa0), 9.4s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/ed451de793143dc255fdf471bf1dcf6de056220623de773353237b5161e849b7), 5.0s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/b086ff63233c1cc915b60fe08c4694252a9560572edfb0d1cd69a7f58be09eb7), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/712bb9dd4870bd466265124cba4ea53365440c16651553a9f2ad7682c434cc60), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/ca6943e5f76c032838f255978a1800f927921504d3e6e8e0cca745c8f40f0e0c), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/d66946a8ccf5a037ffa9df920777ae7570ef32e522dbbf09ce81f39ae5d67704), 4.9s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/b4132de78f2ece1478c197c345c486a68745f12c8aef054ce70830a2b76106c0), 4.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/34d6d03e87b879126b609510c3a42b1a1eac3ba92c0b7b8cc5d77f8a7ab8fade), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/58a863e5a9106d0ecb7c3b32cc6cf8fc7f39a1c4ccf518a815d6881088b3198c), 4.1s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/ab979ff8ff2547f924695f17737e70a4a5ec5cdfb23e0b687176a44ea08e0420), 3.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/1da1972c0116af8a597ac14eb34b5c6dc42d01a3b875798180b3e909cee252dd), 4.1s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/709ac446b0d7ee68f01bf0ed6d50ec0ef621ce2f19cb51653f5bfe5b2fbe6be9), 1.3s
  - The test issuer approved your sale's own holding contract, 5.1s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/9c83c9cc23919fdf2190475878e88f1c3043af4892fc589a466fd7283cecf8d2), 4.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/507f6b544fbe01424d87fe15a714894ba9623f8eef7c07b8bf0b9316d324020f), 4.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/7e99e85072844d605d42aa56416321d85eb267daea1d96e73c028cb6f1d32de7), 4.8s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ba8c908b90c01e923ed861229b2752123198fd2643767fb692f66db72d63f256), 5.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/d9b2489683e7635a3ca12f174c210ba8c8160cf65893b7a140a2ee109e8d2bfb), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/43959d8c7c799ff386850cee746950192960395eac0ef0ee030443fd4e5ce2b2), 4.9s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/9a9d778957fd39b88b2b2be588e74630cd2c5f315d47cd6f193d5612b8b2821d), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/b37a3011c22703e9317f9e5892bbcaa5fad29adf93f2f2ae9c5f4fd753a7b55f), 5.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/cb27a5ad7fdf5fd465e632684c91ce3dc33a26fe0fad0f32b49eabad41cd6056), 4.9s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/b03ebcfccf01a19334c81e7b2c1e45ec0600abaa500e92b10b35b551d840fff7), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/d2cf815bf99378203ea0489c74349f9017a13047f6e4a1e22d04d36c87213745), 0.3s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/73661729d77943fb06e89cde96598dc48e6c8a3e45c940bc84508ddd19097739), 4.9s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/141fe5e59b5b84430dbe670416f872d5d42193a5e1abd7d48a47d17440b91a47), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/a140be72c2b7eccbb025da3077bb834a4689356a77890e36b232f4acd6cf9ddf), 5.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/cfeb971d8755d34a3973c1e0cd70779d4668eb00c67c229ae73be914062260aa), 4.8s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/2a2e9436f13365c673bf8decfd011bcd06d7d4e63623202ce0357f3919448412), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/c0a258f9a5d94d5712d64049c6f72d9bf3e0f74281adf90eef2b6482428f37e3), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/e94cf338179b0be6b1934872dce2071fd0cd6870d880192be2b709d156e441cb), 4.9s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/959a281fba20a375c4f4f2b924a746dafdeaaa72d5e0c5bb0609299db30d04f2), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/d8211ab2917055d63035baeae1c67052e3d57cfb5fbd79a0259526622091e030), 4.9s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6c7dfd6c720a56108c2816d9038e231e5493bfd4ada296fe9d5ab2ce258c0c43), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/bb809bb40c8a92bb81825eb51bb312d75c6d194cea00c9985c9ca2fa44bf3461), 0.4s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/e1f92bc6f5af817cd600b7e7c61b8a1d94612605b994a306417e4a80cc67fc73), 4.9s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/0dd5f91b89a3423673920731f90a8e2339440621d29596c892ad3985b69a3a20), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/a8771e8fcae28a976925fc0dcecc8bc3e1b14887abe3590f31d2b0d480c99dc1), 5.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/49d017dd5fd3f7099a44fbaa4cd759e9674084ea41820eb83a9bb9dc30f94dbe), 4.1s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/4ce07c4d931bf5cb9906fcbb225df88fbad8f78c029bd2d669bb794c087a76de), 6.7s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/d1165bfd964f1550c125ef9a1cedab71eff6b6e21e6ebd2654d89d3c29019c85), 4.6s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/aeb3425d72cb5daa1c1f2cae17951e2fe99848a28ecbf6ecb68d6d107d34cec5), 5.6s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/172c20ba02e856154225c2ee0ca15332b20f67e601781caed00e15d3d8e9dfa3), 4.1s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/d56e652ec8cbce52a9f417bc34d4c0e6baae5809a28b621a5db42020fbc8c1b2), 5.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/eb64daecca94e827034326531905eea65454f0264e1c1001fdb07110cb0d7147), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/dbd5be5976fd04dabefb96a3a293866287b9cf32775fe60739b65b99be10217f), 4.8s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/afcb6522e16fc050289854ff2575ebd99d3bab300d40a1007bb95c5df86ebb3b), 4.9s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 430](https://stellar.expert/explorer/testnet/tx/433eee777a103fdf2b61835c15e14b3614badeb68ccd9370a72b5491c3a07738), 10.2s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/0896fa1f394b387ec79aa3a3e5f4c40a63d94e9206ae4f99ecebde1b186e35a9), 4.9s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
