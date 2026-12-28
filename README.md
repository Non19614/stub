# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**9 visits, 9 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-28 08:53 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 9 | 9 | 0 | 40s, slowest 44s |
| buy | 9 | 9 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 9 | 9 | 0 | 48s, slowest 49s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/646dd0e4f86758cffadb895828e05ca60e436048f3a31b539c0c728f65521153), 6.0s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/d60f97fa02e9748376080a52bc05cfd5476235ac89663fa22b56811eb5bb6fec), 4.4s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/23ae4c0bd0b8311e981f7f7e41817a64b315dbf632156322ebd687957d82ee00), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/3a91c0b3d97efecc5acd4fb8292786cd6b60c8dac6e30d63a5ae8915ecbbd79b), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/9a15e624f0546da0bbdabedd5094aa2c30195b179fc051bbc354ed8ae9f605b5), 5.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/b9d63ea8a0dafd438c828b31f0412cede024be3eb78d1ef01f3b9cd9141c7878), 3.1s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/54cdf5ecd05899cc30087f23478df85d5c655f7351c80d93d6766a4e73ecbbf6), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/a6ea3e333e554bc4f1e547d90efdbb3bb165a1f8b3b72b02b856bfd926fd5c31), 4.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/b94a459e8024a8fba66adc9b8d2dd996e2be3025e992a2ceff1c5d4424067c61), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/a072d11b6ea76dbae0556a27a8da28ca7a7df58a641f301934ad3d41eb5f6cce), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/c440a421421b63dd54543761182047b2f9a4176179a5c954324aa834cf10bca8), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/9b7d87386cf933dfd8cf38a7d422c05e43a93d0955b8a7c5446f334ae946e912), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/733a30920185da2d45a412cb66b4be0b06f56b39d6059488296c50ac67c4626e), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/bc2bdd84d6ba6a3619813f3993d5824a1a56949ea94f760ddf99c19ef56faa07), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/76a467c4759a31b51bdb475baf7a8b9220f9aa3b69dab712cf707a474fb9f51d), 4.6s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/1ec3be2fed390a3ef0aef3636b4dff39debc863da45e30c3537432086914d13d), 3.9s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/12d28d0d58b74325051810de73753bc8c31bd35768b7de03620ac57d56b27374), 9.2s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x5ea226ff8cf488c01c6c794a88607f6946fd2b4398a2140ced685639198be076), 1.1s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/9d65a63b82c25e97fe6253550772eb0c36f534e375117879e9980c4d28d0b934), 9.4s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/3e802740088632c59bb8da427bfb1f5462b16a43cb5c964d5186f57956310817), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6af81a03d3d1784e7c52a4069a21138388b58a08bd69b0d0d056facbc6fd4c78), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/76bb8680c7c039cbe80e85746bf4f91cff9d6b051427ea83ed1ffa44b056b7f3), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/db4fd1d5a48adc00879c1fad141284c159f965555daafb7d612710e9c234f4e3), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/9e779668744d880f0f94cba08997a57b384e1eaa03a7a25e0220072811bb46ad), 5.4s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
