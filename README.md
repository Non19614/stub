# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**5 visits, 5 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-26 23:06 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 5 | 5 | 0 | 40s, slowest 41s |
| buy | 5 | 5 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 5 | 5 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/b6ed54ddd566b4f5a7830c385e3fd7651420f723fdeb233021d923feb405e922), 4.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/5fcd38aa32a672dac49e8f6e0a479d5d573c8a254c90eda952e2624f49f646df), 0.8s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/521907dac5eac1604c42dad33e372fb4bab5798f91d4bfa6947a652b5d7a9d78), 4.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/a84cd1bf24845ade45a13f06cf8d68cdd178d51ec1b6f45a9a2e2aae959c6aec), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/5791df98b3e4f5b28cf14c10c72eb26f53016129a5e6003e725e38172b915073), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/ed730031ef6682ffe126a01c78162e9e314fd079194556afe24650cb4cb89262), 4.7s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/15edec634a68c4b9704e08402d0257cded843e4d0a99ef41705bf8c41bfcc86b), 3.2s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/873496ee7675c62542d431fc0d00928e4e9d90333ee06780cd6dcebac74e760c), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/e02317c871190d62b2294242195b47d5ff7032527f3819bde417be93353be0f1), 4.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d319d159db1634d79bc6479a39d524ebe9fa4060071feab55d0ba66803f856c6), 3.1s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/d1a0915423b1117785d2e8dcdbb7e65d0d903cccdc8099695a24c7b18793d139), 9.9s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/2f0954abf96ee8813c1070493bd7b0f64a784f826f7202623a99c7260cb618a9), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/430e49c985da00f7ff91c0ce321915aafcbfc6390c909f738fe467ba59491154), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/878ed751ee246ae2ce029b2a5ba4ca9fbf4a94d41f1c9532d5def6fb934f80ed), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/81119d8557d0fcbc0c674cd15288595e86a4172e838944417b089ee385c96458), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/f5db355b4a33dcc05755638afb9e133ef46f208a91beee448be34d8b45b8368f), 4.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/3cb697b57d72ce6efc23e7c3e7c961523de3007a3a33517e74f721f372d48b2e), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/1fc9f472122be4c1cf38408194a4f0247cec6f50cd952887892d1281c52847bc), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x8200f1b741b3028516adc1e5912b5ff068bd7440b4d5caf8a51420f3db931801), 0.7s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/3c5fc4fc6fc0062a00f25c6483195d18d3afba014e765f3bd104191b28a3a9e8), 9.6s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/b61d0506e11bd66ad07c7ea0e32b60722eb1e83aaf8a4abbc62a522231c6bfb5), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/7de15e4ec30a0d104ad1071867a9de5774c9732bf6b7f74607cfaf3092d5b7ef), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/6297c7e87b8872cbaf1460578245d5317d64e1c3b30ee639c58a457d815d1ab6), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/76165b7df482169b207abb3d834256ae1a63e2a5355413adfc83bf3c37210c05), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/80e9a03b9376e48f7153c816c6d8b27b75ffd47aa80e8830872afb62c9a1c15f), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
