# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pool in one press, and puts money in that pool and takes it out.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**14 visits, 14 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-29 23:57 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 14 | 14 | 0 | 40s, slowest 44s |
| buy | 14 | 14 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 14 | 14 | 0 | 48s, slowest 49s |
| sell to another visitor | 2 | 2 | 0 | 75s, slowest 83s |
| sell in a quarterly fund | 2 | 2 | 0 | 250s, slowest 255s |
| sell to the pool in one press | 1 | 1 | 0 | 79s, slowest 79s |
| lend to the pool | 1 | 1 | 0 | 20s, slowest 20s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Lend | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/2f92e14e94616f6f78439b775e270f4ea6a001fd818d15018958edea719b2255), 4.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/e31ea4d7163d9ad29aec4be839a12a18142aec2f5e4205adb4e78caa02c49646), 0.3s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/d6c45fcec1edba949bb62826afcb27167abf41481018f94bbf785374f58c5cc5), 5.2s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/d3c3bfffce25e77754d56758ac5aea442f271008ab074b8dbe153f3df77e1a31), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/7d55fe8be13276310727dde09886c9a81e268acbe9c7696cb6aee49e51385043), 5.3s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/1acbb47cb8144088e0b6f108621c43233b379f52af0758a199748550d928137f), 4.4s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d794b3ad621d546e1f776ac8f9d3b16eabb8e7193ba91a3aeaec0e24cc937c2e), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/6b147e71557bb365abc77129609cedf16636d9afea34dd62a39a0f4cf456ae93), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/adade1b92501ab7fad9caa713f0c6544e870ab4655ec67a5424fc3a298ae3647), 3.7s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/02512402b36e1ed264465ab937109fe0cbf2d486f2bab9eeae8484790ace0c6f), 4.0s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/e0295d365cde8204784c48405704f378dfe08b52d72828c65b7ec32380229fa5), 9.9s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/7ef824e74643cd508fde88b5238778ff4dde8b9846f2cd8c2216ccaf56a81951), 5.2s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/1acbbd0ccb248a9e00bdd87d310163a904da87f0d13ec1b8f5af1cd3f1f9afd5), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/8e522919bced3b9c6217cb27447df6069a4b321df7d58f1c5c0e34ab68a15b2b), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/3d40c9ef26776ab5a12f7e070846bf7eaad16e31b7eaa1e6642cb9b770881632), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/3f65946ddc856d5bef8652b00ec3b1379f97bd36a6e37999716d206651deaed0), 4.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/e26d2cb67142d11046e6dc1f7d11b65842f17152cf5b2b4debe89e3dddb6c657), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/88d8dacab8704c42104207c29578326f6010de1e5abd3d375e38e3235405f3ce), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x79e4b03f9a56516351ebac293f0530d74706688da10d8514067e66b2d62c1f01), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/40c681c57eebc7f680c99e16ef5d6fa7f99d0bd6c5022f5a408ff0ba2ad64fc1), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/aa6984bbffb176733696f491aaccf1f8b6490181c840051960c2faff679d180d), 5.2s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/fed68033014edc538b66d2a2723789e717a7e4192e251fc4edb3e44562b1cd6f), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/655a7f79cdf30c329be5184f5b92b5d9919f16eee301d85b7475e1703db8cad4), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/ae601887145d02c1be3e388a4e515ac2f9e1e879b69a7dfba2f34a21c34a7b18), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/e875a933eb7bd53600322e635ba1167e4fa30e5b2022f2ea4bdb74e6339bfad4), 4.4s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/f08ae3a26c62ed14204cdefa0d89a725bceb7c650f2815381562e9cbf3392015), 5.2s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/2a6b807462909f61aa1327c1301dcb6deef9088e9295c8c0eec282f3186b8d6c), 4.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/cad1ac257c2b17f2184b073916544c22358a439c179ac6feff6e5ca20ec71140), 4.4s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/2acd2c72a24e511bb2ccd7defa177b79a03bd0dc075cc6c6804561e966ad5ee2), 3.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/48a237497249ec562b7e8c662b81d4fe6f164a2a04b3c7318205edf7410916cc), 5.2s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/58b38aaa81b48a915a092ba0be05715420cbd14b1b04e606f8e8ae56e7b247c6), 6.4s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/4afb99975ebc03d34c6477a40a93f3874496cf333e758a08ef5f489f46615cc0), 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/9f8b2ebe5fcda0915c7f69ae06ced27223a6cbc317692c52f526ddb159519dfa), 5.2s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/60d09ca53c5688f75270ba71170981acb6f5189734d784c45ada06f7de107015), 3.0s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/06266e638b7d880e37368daa060b323a21d5027d4f15b3b632e46951795ca925), 4.4s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/27565ba8816a78773cc64f95d1c96f013db2d9a65b1f5f186a55028844180c63), 1.9s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/eba7aa21be71d4bb3e573a01c6adbb9a542baf3f82d796b73d3146e0b802a690), 5.2s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/357a984bc9fa2973ee5c7316eff26cd16f242c4b0626e4ffb7c34764751abea0), 4.5s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/2adb8d32554c640e13b5185732a0052c9a874add9843ac98f393faa19ad3529c), 5.2s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
