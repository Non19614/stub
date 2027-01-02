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

**33 visits, 32 without any fault, 1 with one.** First 2026-12-25 14:23, last 2027-01-02 07:15 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 33 | 33 | 0 | 41s, slowest 44s |
| buy | 33 | 33 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 33 | 32 | 1 | 48s, slowest 49s |
| sell to another visitor | 21 | 21 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 21 | 21 | 0 | 235s, slowest 285s |
| sell to the pool in one press | 20 | 20 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 17 | 17 | 0 | 30s, slowest 34s |
| sell at a discount, the fund pays 80% | 17 | 17 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 17 | 17 | 0 | 25s, slowest 25s |
| sell to the pool that pays 60% | 11 | 11 | 0 | 30s, slowest 30s |
| lend to the pool | 20 | 20 | 0 | 24s, slowest 25s |
| lend to the pool that pays 60% | 11 | 11 | 0 | 25s, slowest 26s |
| open a pool for a new fund, and sell to it | 15 | 15 | 0 | 79s, slowest 80s |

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
| 2027-01-02 07:15 | [sale 444](https://stub-puce.vercel.app/sale/444), 40s | [sale 445](https://stub-puce.vercel.app/sale/445), 39s | [sale 446](https://stub-puce.vercel.app/sale/446), 49s | [sale 447](https://stub-puce.vercel.app/sale/447), 67s | [sale 448](https://stub-puce.vercel.app/sale/448), 250s | [sale 449](https://stub-puce.vercel.app/sale/449), 20s | [sale 450](https://stub-puce.vercel.app/sale/450), 25s | [sale 451](https://stub-puce.vercel.app/sale/451), 25s | [sale 452](https://stub-puce.vercel.app/sale/452), 25s | [sale 453](https://stub-puce.vercel.app/sale/453), 29s | ok, 20s | ok, 20s | [sale 454](https://stub-puce.vercel.app/sale/454), 80s | ok | [log](https://github.com/Non19614/stub/actions/runs/53264936099) |
| 2027-01-02 00:41 | [sale 431](https://stub-puce.vercel.app/sale/431), 41s | [sale 432](https://stub-puce.vercel.app/sale/432), 38s | [sale 433](https://stub-puce.vercel.app/sale/433), 49s | [sale 434](https://stub-puce.vercel.app/sale/434), 72s | [sale 435](https://stub-puce.vercel.app/sale/435), 235s | [sale 436](https://stub-puce.vercel.app/sale/436), 80s | [sale 437](https://stub-puce.vercel.app/sale/437), 29s | [sale 438](https://stub-puce.vercel.app/sale/438), 25s | [sale 439](https://stub-puce.vercel.app/sale/439), 25s | [sale 440](https://stub-puce.vercel.app/sale/440), 30s | ok, 25s | ok, 25s | [sale 441](https://stub-puce.vercel.app/sale/441), 79s | ok | [log](https://github.com/Non19614/stub/actions/runs/53224368847) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ed21041791e60f8515901b9f80f6c56a2946f03904c3e4d6008c24bbd76533f5), 5.7s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/11833966072714c7d26cde81463af8000c4f0edce02476ba2a0d020dbcea7710), 0.2s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/34ae411a014cd2f6be42a609c7391772264ae70b94ad2a3ac0d4e8d03e56e4e5), 5.1s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/05b79d69e9697e19c060576f63019aec8510cb60b12d4be3fcf6ef48fdc2ae45), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/6c81e677148d940213b909a35ae36295000f176a79307e23a2eb06fac46cb76b), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b851291c374828291fd37347131ed985e3f2ff329378b15129711b370ebad5c4), 5.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/564624f515d1a9cacd47f4d75a4d25c2ffaf69473517b9dd7a967eda1b4f6bac), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/7a737f7b0ebc2728305e12de6fb83cf7dca4d74c034c27944f061c3cb851a476), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/63442d8e1f539bddd281be92e5aa59cfc7127e7bb89d2ec374de97cc0099791b), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/a7414a7f91cb349da3fa7d2264450533f10bc73063fd6332e96cea202f527ab9), 4.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/b0baffae0f39ae4f2b1e4b155b6b2c52b61f287528bc5059530490e9a8517426), 10.4s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/ed0fdc2310fd4518be1cc3246592c97f36366705797d695fe0250f41582ea4e1), 4.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/7d7d8eb5c32f6bc3654401fff5d3ec2b1badeccc384a2b5615fa7c8fa1770662), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/ea0217377a92105f0114da9798aa936c5721bb399a9459a15353a6d035126b1a), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/292eb64e2a4d853f187bab885b00540956d8a80b095f0c8155bff370ce438a8e), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2c12a230bcfc15682a15d0fbcfb6672b15eff974502153077677b6c49eff2db6), 5.1s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/4a5dad0676363a6023ab15196d92eb887ccd7acba546d138f45744ddb88245ca), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/d4e67446fc3c900c59981083a21b4c2ee83d9c816bd9b6d56455e839f13b808e), 10.5s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xb385a5c9381c6779275a8c80473e2d884745cef5e6e6bd0d69747499a8eca227), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/a3a47faa9cfac9be1a9d7a18fe90cd4a7e3777e3adf6986cccb527567208392d), 5.5s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/660446ab2ad9c37db9377829e5154c1649dbfe26e58b2007ac6af9c3229e393d), 5.1s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/818c7f2a8e37f8a5ff2329f2e08c4d44e513efdfb2028ed7dda5b2067e0eec37), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a6e3aedd8b4c28a858ac51af18c0a767f0865fe94faddbdc2acdb476d5411871), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/220912efc8b76548d24dcb07b63e81154545d325a734c1fe774263f90364f349), 5.1s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/bd23b5753fe679cb8c730b0cd8fd6364e482a56239c345d7449a5089d7ef5815), 5.1s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/26fcc3d4ee422366f1cbb871e5759ea93a1c43aad739fa86338d43db6909014e), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/a0cdbf137af1ef79cc0c088b7229ba5a1777043e3006c6797d8c7f7886099d69), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/680d6fadb8ccc5c8c4599214740be1bed16c19e9348733894af5cd6a8b1a98d8), 5.1s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/fe272dcf5bee485e01d0aaf80f380c86db1f1b45a803549332cd4076ebcb57c2), 3.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/0ff215baebfa22d3b41551b2bcd3836bc1cf040daa765c1685b1312b6c4b298a), 2.2s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/3e0f326066efd6083e1ebb738da21831d814ea098d562566354cffae624b4847), 1.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/943660116c59bd7c0927d0059b260ec58df5c34c0edff4d7286898f1bde434b7), 0.3s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/e36c432a606a156186809f87a58bfbc3ed6f3467eaf14beadd2c63a3d7a7bab6), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/fec7b0f64980bfbf2cf63c7264fa3c58554d62d66bfb85d09a1bf05316b27861), 4.4s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/c95a33f965e3f37efe7bb5ba7dd98361788fa6355d5e33be6e687807a54d1f73), 5.1s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/378fa379d88a49dc5f5208dec18f04509922a7503683e720de373f1ff11dd34c), 1.9s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/4f6c5b1e4e07ba88dc62df59a4cc469f2728492bf9da3a0330a41a7c307ffe25), 0.0s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/f4327ec2314eb6a3093d3a70e96ef42e87b05baf8a29b7840f0e51dff0f3ce2b), 4.4s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/930d6b4157ea28d478d7aea41470b6c893dc569115bd31736fffeedf6cc08a18), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/501dc11923882be93fedb12bc7f0243d87a533fbd6982eb20f3d1ddb302891f2), 5.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/04a02d1b949e954877082e72e9aa2202b9cf5a21146996670659ebb6edd1bceb), 4.4s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/9ead8ec017963b7de6b2da9ec9d52df1e2faaeb08e3aef767b11eafbaafb10f4), 1.9s
  - The test issuer approved your sale's own holding contract, 0.2s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/0add827a9ca98a640b88ead4532d031c9ff1904a980d81fa1f02ca0b01c06e15), 4.4s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/a870c93506698055459166ceb552b249e4e43ae6660aa3d4fd47486f137531f6), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/0bbd9e23c25089a66b56ab5e42a52b66d497e4fc934f422cf8876153d5f45767), 5.2s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/2f90371866236a33ba4a94ff28135164a14739116213dc7bc0ed27446915317f), 5.1s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/c26a037ed366bb5d564789ebee7c6ae3b32c19cc20c9de5706ddcf62dda2e5a1), 6.2s
  - The test issuer approved your sale's own holding contract, 0.9s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/19318db1a95b36895b9b0879414b7de073dd8a8ba50e9bf5a674befff2aded84), 4.5s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/bcb396dfffdbc89d94ea64dc9a5c7c1a5ae4c4be729a9b27c0e027cd182f2adf), 3.7s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/d707cdaad5da26fc3c5f8c124ec961d5d1a0ea7344bfeda6db6627f1f3f2c680), 5.2s
- **sell to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/61b0d24cb6d217d56d0fe675f9c1af713556bbbf7c2059d44c78710db467151f), 6.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/868d62272b0f013978742b05ee8d85c1d9bcc89816d3928e68b09ef887398581), 0.0s
  - [You sold 10 shares for 6.00 USDC](https://stellar.expert/explorer/testnet/tx/cd31c96c03d38c4cd47ad018414509f9d167790e69d68128441d3766e22ef91b), 5.1s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/09e346f53529acae1b312bf09f31bc2d9d75559869429b09e79913b8c2329167), 4.4s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/6692250fb9d8a28eaffc42f546477557f8171b4f8194575b8712eaa64937ff1c), 5.1s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/a69cc92428e8b539eda1c025e2c44507f5f7470c9108e295dd7a7bc2213beacf), 4.4s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f5539c03e938fe475d29bd05c7925def8649c1c682ab2c4ebdfc8828be983e8b), 1.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/7b71627446dbfb8895f00f2a5da5c73c3aa515be97f1eac4a4b7d23c1088f540), 5.2s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/66cf3e8634ac2295cd7bc3781e39982f5ad3b090575aeeb40d8f4b075432a6ac), 4.4s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/39037d3570f06c5ba3229aa95658a0a110f3c9b7df76f08b0b3b7c4286089c98), 4.4s
- **lend to the pool that pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/f8b7576170c83576e0bb5541b93b1088f94c42c3fdfd4148f4f08ccf4534a1af), 1.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/e2206e1a6b995107632252f823a30c3cd2997c5bdafc21d60e845683fee92dc5), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/732b018d47cb8f195e770dbc86616874826a03e171177f3fcbc6451be7f59aa3), 4.4s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/77a123afa9d1eacc0c477ba809e337e929fd4296e79c644bb8081001d24db66b), 5.1s
- **open a pool for a new fund, and sell to it**
  - [ROBOT paid 80% of what it says, for sale 454](https://stellar.expert/explorer/testnet/tx/97834505cf38a8d3a342a00fb77bb45d1ae5edf38393ffdf485e85d84fe428bd), 10.4s
  - [The pool has its money back, and lent it out again](https://stellar.expert/explorer/testnet/tx/aaa0c04db370afae1e6c7d8ebc7fcf549f254af4b169ca7c3ed89b0968cee311), 5.2s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
