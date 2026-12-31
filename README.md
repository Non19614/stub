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

**29 visits, 28 without any fault, 1 with one.** First 2026-12-25 14:23, last 2026-12-31 22:38 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 29 | 29 | 0 | 41s, slowest 44s |
| buy | 29 | 29 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 29 | 28 | 1 | 48s, slowest 49s |
| sell to another visitor | 17 | 17 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 17 | 17 | 0 | 235s, slowest 285s |
| sell to the pool in one press | 16 | 16 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 13 | 13 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 13 | 13 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 13 | 13 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 7 | 7 | 0 | 30s, slowest 30s |
| lend to the pool | 16 | 16 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 7 | 7 | 0 | 25s, slowest 26s |
| open a pool for a new fund, and sell to it | 11 | 11 | 0 | 79s, slowest 80s |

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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/39008658df34131325adb8fac11bf4a89c7a931650ea98f7e774d82276c7680b), 4.9s
  - The test issuer approved your sale's own holding contract, 0.1s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/f5a2481a3ae40e5de498acc581337956f0a3fea53ae5b61c00ed084875485d27), 4.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/f6bb056d45d901a6c3346b42b10a7415d739742b06506ff85190216e0e2500fe), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f546e3537200cd2c5c0587f31cfc4f909168cc4b2de424699e330290c1c02999), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d2572dc65cf50d1f55a0df4f765b5df791c7ad585dc83fd477db0a61e2ab4826), 4.3s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/17845f61095ad84db9fb0e6e94377f2bc7831cd73a9dbe31c18d532259906140), 3.1s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/bfb6b743b55563112ea877fb643e59a946c77945ebdf7cf7d3bbcbbebb592523), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/3eea7e6f1d7cba66b9864b9f33979d9c465879992c7481b093f41e1430b266ea), 3.5s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/acbb2c494a6361a5ee5736bbbee8bca3ad741fc3c8f0651fcbcdde019f44ae4b), 3.1s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/0fae05bd421928f7d39e96466516dbffa81978dacfcfc7e7e028510e30225889), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/8c7595972b0cb6328a07f5bb0a72dde54e99d3f4c4caaa5c0d4c7f3c6ebfb32c), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/d43b3d5bf373e483225aafc0da56341247522d6e80286bc1984644e4f5f9f03b), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/6744e0bd415f1c214a2d876b0b889bd53f6b604488f47bb8a30f760ab0d81f89), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/130061efb17036aaa18abe63db0afdd2b3f0b1c9b3d7d9a5db5746b557adcd97), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/063273ee27c3eb11667656ce9561cfdcca529445722c8cd686cb93cf19e7c530), 4.7s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/23663b11aedcc45205af1e6cf7400022857963057917a81eb5542938043fbf09), 3.8s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/cbb6334fab5a0260b2ec19b1352e3c2fb5728684b3461c89d129d1242ede3f0d), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x96a5cb481eeef4c432bb35d3dc352750ec18e1676df09c149479593c3c36ca3d), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/6bfa52d82b722da8045068989ecc3c3c02db6ce318d624e365a32780df12e8ef), 5.0s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/0b67b8de77e04c6fa247f86436043be6f9c280c1db7f9f51f8010b8831d25d05), 5.3s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/027a477a3d0d6ee10b921e7f29a3a83c82eea1b2648d03901b60e99ebb039eef), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/9053edc86a53821d49d3f72e71574779d5a2f4f14fb909d3eaf8fb5ef0040d66), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/77eee172de3baff9f24849c23e6fd0f7df016a31f47a500a8fc0069979efa123), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3dd7ca15e8f87dfc9462ca3218739f54fa224e8f78f36548a34d0651def75f0f), 4.4s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/988da7129ea88efb4bf8f0ae2a1a87dfcae6a0e9fb9849c5a898201e73bec1d4), 4.6s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/762aa1c118a1b01b39ba79501a4a6788f333574145cf809469f7bfc5af49e4df), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/caf206dcbb44ea2bd8ca21b900785106b99b9c55c05e5edcebbc4ae6c8f28c77), 5.3s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/0fc80acef8e323a53dceb69a491e24e520ce842337b944333a6260caf00eaa42), 2.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/aa87bc9d8ab6ba7c93873c2928181675eb75ad9b5239c51dea5c9997245b4eda), 4.6s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/9855bc15da37b3a70a6700490ca44819f6b1ddeb6a232c00a24a97f5bb6cded1), 5.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/cd6dd1b2b5b9931acbb174f7c9f3180dbb4aae1f9c2f3835bc7f397da5be2ca2), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/0eaf4b6bef3647f5b1253ab1d90f8896e6fcd05c9fec24c8d72247fa28973ac2), 4.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/69b970febf7309afed1d3d61017b7f7cb547b677923cbbb2ce4b4a6fd4f533ea), 3.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/95da9227563a23b767357f891af81e70c6c1b40d923f121a188501b838ba1fa2), 4.8s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/c107cc4cd5f1d0d52698ee13960aeb202d8d2c3ac4c7198b1939fabd27a57d6d), 5.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/2e9cf80223c5c3a1aa0cc9b4125aec69b9e84965af5efb6ea7f100a0a963822d), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/4d80b7ad902dff8831b044148fc01c20beb04bf0039f4490aa3f65421aab6df5), 4.7s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/6b79e86af536b7687b966976754666420cb94cc7193331d4ba1a151d88bb1ee5), 4.6s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/4707ea5a8b277048370837eccaa33fe686167800cd39a3de32a348592300303d), 4.6s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/e2d9abad68eeb39d520d72bc48311266ac6ffd92e3d4e415bc81cda3db1eb8ce), 4.6s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ba6ef8617fa72830197c709a1b110ffc315824bce42fdde78a44be2a8d6841af), 1.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/335de9c7ae9fae2ee18bed1e1fa4d36fc3371a192628272aa8e0d15f2557303c), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/b095989d9a377dd812617fe2e0eb3b0240fe289524fadb2b56ed64edbcd34b00), 5.4s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/56d631026d177ed7b37d0b3f732e9e712dd4163e397c78f371fb9fe6448354b3), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/bdba12711f8536b883c7237b6f1872cd8c6a64f4080fea2d3078e27110801cb2), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/14b26e9276b90156ca3d2961e410fca1dcaaa6f082727c0bd2713a337b33bbff), 4.5s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6264939b258d25ab854e4608f4308e0127ce563340c826e2ab0f2b997913a741), 5.7s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/45640e3ae418e799a3ffa53bbb32c3dc72d7f444926897795a927e35fd7a6786), 5.5s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/17859c8864eebfbbcc5e241f2b5f92348962e7f6185e62695cc515bc048fec14), 3.9s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/fcf6294025f1abdea8e5fc7d25bb064709cdf92b258140088a7c36bba83d394d), 4.7s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/3b99933da2c50bb86a6c44dadc92e92c6870f8f0cfb3de919c665a87c4139b08), 5.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/89ff5f07243fa9957c7292d55105da22320b0e6f8dd7aed24ffcfcc6fe7319e7), 0.0s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/ef4eac19602c4417c93b2082404cdc71aacf0764c2ae048f72f2015a72040993), 5.4s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/e83f6f64ba5d77e7a1b8c1daa334b45043cd82f32284815412ed544362ba96df), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/4636dc255049304c2607f8dc7401610e4e0d52e924c6f8f73137605a7ef11bd4), 5.5s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/34d5dd0afbcb66b7e397485b812de0e3627445fa7d53af669f0a9f32ad2c1ad9), 4.4s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/dae1a99c10a67b52acec78c460d0b5ee91954ecd9b43d937a5bb7a311481029e), 5.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/105f926abb9d9169044625c4dfcd4ca98eb915f32940e2ad00e75b8af5a19539), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/9584020744b3a9221919c71f1cfd26cd2892c5fc69323d76f1ee78260df628c8), 5.3s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/2485303e748875f1402ec1b10a38cc6d91c5fe6895ec9c7670e6cc66c7ee4fe7), 3.6s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/4dd9e4a1ca45d5e555c0e45e407c0606aff1d83f7ef9e2ce84791e4bc9c0ec20), 6.6s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/9b23e14679fc02c763ac1307508c556e66500692232e0c3f4437ba73e4122223), 4.7s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/cec57eb5fa8698d46d23cc7ce4f2bce0c5c559aa3cad0c4ded22aa991579c37b), 5.4s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/6e5c68eb884164f71dd20f89fed01dd94838aa0bcfc4b68a89f5517c6a16b2c4), 4.5s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 394](https://stellar.expert/explorer/testnet/tx/8f26fad22ccbff7591339489e7700a30625619b92ab9bee83f4a9143bea64323), 9.9s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/1ad8762c6afff51bfd5746959f03334eb561dd6101cbc96324fac4c6be1692eb), 5.4s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
