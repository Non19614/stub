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

**30 visits, 29 without any fault, 1 with one.** First 2026-12-25 14:23, last 2027-01-01 11:39 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 30 | 30 | 0 | 41s, slowest 44s |
| buy | 30 | 30 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 30 | 29 | 1 | 48s, slowest 49s |
| sell to another visitor | 18 | 18 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 18 | 18 | 0 | 239s, slowest 285s |
| sell to the pool in one press | 17 | 17 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 14 | 14 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 14 | 14 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 14 | 14 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 8 | 8 | 0 | 30s, slowest 30s |
| lend to the pool | 17 | 17 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 8 | 8 | 0 | 23s, slowest 26s |
| open a pool for a new fund, and sell to it | 12 | 12 | 0 | 80s, slowest 80s |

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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/7fbb6cd0a3d4fe91767bca45891f5f0dda97badaaa5b62c07a9dd88828c95d59), 6.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/54fea11585c7e1a62be4075464eb6264e7d9c626614db2cda8ee5cb602ec3a71), 0.3s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/80407e171b3debdaa047d53508fa789b0e6e79e137c8ab63b6559f338f12f69c), 5.1s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/ea56a15ac647f488e65e337e73562004f55c54a495f762cf90e9da474bc6d2ba), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/9383475c84a336641d4c21e810efe96aa5e6e38e14e566d63685521212ac3ef0), 5.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/53f2d50a003740f5017e89dfde3a989231aa1ecb7fc6ec1026d3aadde3f953c7), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/08542b030dac736f79cb54de8b1323d516e025fddcf78bd695d5aa3df8efb9ef), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/3912e538bd1ffb274a4438b0e2c94334f38cdfd1309890f99265a816af624b63), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/1aa093c4a51cad4db754bad0a6da896484741526f0280cc433718ddf2bda9542), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/a5b0d44d354877345c16756e86dd5ae95fb6d58845add53a8e22b5158b68cf72), 4.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/9872fd28fa36c79216c5fbdd2e8346202f591b5689f9b572d25ed9403fe9d9d3), 9.9s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b20d95fbb42025e87be4e6af19579781bd604a04fcc2de7bc4a9167c50dabdc5), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/936b26441f655a88a08d04777027621dbfb7121664411d99193a308249c0bfae), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/f364703c5110784c1ebf7a5023960290b341cf758b2c70597086563ce717b4f9), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/7681d1d6ff7dc1141c4d256aac583e4192efcabbf0a3a42c375dfb286b8546f6), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/aa61c368d36be27dd1b0ab41fa4f45516b01598621bebdb74bc1beb91ad1cb52), 5.1s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/169269c1898312318d657369cd126d00e4bdbc0e2867858272a525788c2680ab), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/6ec4bd48a60a4c15df1bca558150a840ba06915b53e98f7ed8515f6d0bb4b790), 10.5s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x4fb1b92a53d741ad160d62b6f3b931d623f4353d8340758eaf2b2aa393bd1562), 0.6s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/c93133c08db1742415339dc75455787e0865eda24ee488ab0fb8b806385617ac), 9.3s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/82a7171ebec0372348e8de557bb7d6e3a3f5312a4f56868da381c727535d62af), 5.1s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/25af5b342ce98f9262bc19f39b17ef289b4ee63cd8a17f8da3105a11c5c64f5e), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/e2dcbcc42d6ca2b3a26fe497ba855ecad21aa79243b7bafd63847d023f93fdc1), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/3a3db68dd6f92132659f62bcf538605e19ac203d7f7525e32c721414972cb5ea), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c49e081a7c42a016c62cbd0afc7de9547b90ed74e47e3f68e563db981e9e09fc), 5.1s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/6c414b2b3fde3784f3a94210ecb1f7d31e83ed0f8aeb788bbe094a5ff927393e), 5.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/1ec537a68577920614581bfcb5bdb1efca000ce730fabda5f3ead9fc089c6521), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/8b00ad6a2665a81ad5ccd524aef20e71a5d4df3976ecfd6a995bd202b4a56f0c), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/7ece2ed2ce93bc12353e97b99c5124b1be746cd7c3d529446c1856cd69d07f36), 2.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/7fcfae5a994b27af65c0df59d8e242d8a0fc14389c1f9c4e32fede0addb4f487), 5.1s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/61bbfa76db5fc014099db661efff872fba617d42a483f792dd4caae3cd1f6fe5), 6.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/8fb878872c3e719bcbf852d92fa6900fafc29842ff1ba05ee1c84cc28ecf40ba), 0.2s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/96c055694fd73d1da21bebf6396d1932806e2320aaed0a7d473d8bc136b1d67a), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/1fa2c783bb25c79ffe558e4f55b4830d97721235c86aee68005a936b17318223), 3.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/37430f66716d513d130457ccc046be431fc56944a9f5556b667ae6e2c86e04f9), 5.1s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/c2d21dbd879dc9bcaa5c8a7e4c5318545c9d470c4f44fc997446b94968527524), 6.2s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/1668d0b10e9f08d03bb5094e2979c69951bfcf4d7f149058ff5181bd1383be79), 4.5s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/d62526e8ddf8de50e055b181b5c848bf4c7f5f07aeac39e7203c4af11b774cdb), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/9f8b7d9ea111303578a1cd4e0ac5b58a2458c997d034c539a43d4157b9f5af88), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/f0ede146ca5dbf38bf47552a247b2635a3c577db122150451f9676524b5470e1), 5.1s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e187f2d6f56d2a9efe34bcd3ef29179795da7fda75eaab5611919d943389dd6a), 6.2s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/9b686d913f4f040fd14057dddab2ce3e62450620f9fce5a5f430807f01a33ec6), 5.2s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/b823485d391cb45eadc152ca3e0dac1700fbf6edef24bd5a75f6e4c5e6dd041c), 3.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/321d8858cbe4ec68c914e7a1288ca74d1b993090416e2925392e7a6116ad7385), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/4012c348a6b77c97c485b2b86a1780785e57ae391e42b74a8db3f4cad30c32c1), 4.4s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/69d74169a58e0ef2a410551546db0e246d617da4e7bcbe625d16e059d18783f4), 6.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/3caf26b802c9942bbf4bdb509f7393fc99d1a6b095ee0013a5e0bcc2883f32a4), 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/8a52c0f0d5488496297b5f781f537640d5fd351c8fd5f0e968cbbecbc75a60d1), 4.5s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/f36684bc53c3f02ce26b401d2856c2b740b4d8c3b00865c8aab04093ee853223), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/becb20c51ffd3c78c926233c68db90e8fe7feb304a30a9da87b53d7ed022629b), 5.2s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/35d2c4da74b4d779b8da5e3cb74f92b6b15104dde6c91d031dd532bf5d5f1411), 6.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/303a7b9976994c69508676c6668bf69a5c90f274a769a041f39107ed9be8e6f3), 0.2s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/d040be71f94e0cdeee09a1d558314804f789f5d6ce36fbb2f391b54a480ac0b5), 4.5s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/6f5aaea4acd6b4d74afd9dae577b0f3910b6d7230008d224844c09876d230955), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/6bbdb433defbd375727d3f32f388e65b6d80179f961c7d796aa0c122589ef947), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/f5fc6c329b0d5504d3364472adac2eed5dce6eeac5ffd2ce467ba49ca66cc3ec), 5.1s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/5cef2b5ac572211653bcd78f5d08c636d9d77648ca32ea678dff7ca9839b242f), 6.2s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/218e8d7d09819b9abfacb409dda70ed5b8dd23221526ee8e981c38de7414f269), 5.2s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/208c475dcbee2b279f9d79b62268cc1d9de05f7b0e5d72ca6c01fb09453d833a), 5.1s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/d93025d67ee9099a0b8dd7609db1480a0a84d948e06bb4930f2e4540e6238f07), 4.4s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/03810d35973c3b445b2e323c1bec82a4e4c48f43d021325a1606bcecbff66cbe), 1.2s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/e99bdfd3e45748e6cbb6983e16dd18c24531d1770d17250496632d1b05d4cd5c), 5.2s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/e1cbd9d04e4d6bf64ee8b0a0536b8d4bee0453e674fff690a53a9f02bc4d917a), 5.1s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/20e5d6760b7de1bd8b38644d54a9ae7e3b3e8c9abcecd70b583c9ca0c5b0f64d), 4.4s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 417](https://stellar.expert/explorer/testnet/tx/dc89c695884a57d8eef2d8330e598709e34aca953b5a9c7155d02d6d28b802d7), 10.5s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/9c41b89471e6d4767a443cb759e97ff71fb544ec8e847bc8ddbabe1e153568bc), 5.1s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
