# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**10 visits, 10 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-28 19:58 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 10 | 10 | 0 | 40s, slowest 44s |
| buy | 10 | 10 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 10 | 10 | 0 | 48s, slowest 49s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/d8e640599c824822626710d21104d631ebdbb505107419082ec3dfb27bc176a5), 4.2s
  - The test issuer approved your sale's own holding contract, 0.8s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/d3f68d648daa3b2451532439390178e308815079131174d88405cd862e0d1d02), 4.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/08f90544e127a4f0b279129d6ca25b8aacda63a2e3f8024e55d084750b724b2f), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/725e4ae89ffb1a95f82261d7fc6b3594e0a7818e227ea01e30a27aa613ee041f), 4.6s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d4e01b97e0e4313b22455d05973ac475d38abd37ff8f36cbfde92b0d4effabce), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/6f963015e35c96aaebe9921e75a187ed0347e625970e925fe1afca4a0a112087), 4.6s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/cf264e4f4a0d5b1f069de72506814e6cebd8c1f60fe58fdfc8adfb59ec7043db), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/129d558f2132aea246ec7c7e34e2ec94f1ab1d3294a0e7c08af1dd9907de21ef), 4.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/6f53d259e415a2c07764eac8df2915e4ffad42c60e7e44a32c6cd13ad8658daa), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/b0b856b8993ee59ee66c0d7657c1efc60d57c8a656f0dfff62f51d21b1ed7b7f), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/711b40c2e37c7bb5e4f6d7e78f646a5101a23f0203b907dd2f356894376dc7c9), 5.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/14e8b2f3f66ef0a1110be210f6418fb481adc6574af55168a963a8ad03e6ce98), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d8b6ccf35505f04f92894e36ee78a76383001c8cdeb98179797db50ed6109994), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/b621b1c5f277df280391e4b4ef984c5b05d1b146aca605cb9b4fad9ca7d67c20), 5.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/1c9e78d5e5d648c7c6f7ea600dd0972d641cd7edf295ebd76bb90c151333b972), 4.5s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d1b62c346494113186b0f912d22f841da05c68ff7ecd3f3263c2647b4957fdc6), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/9df358f0c3ee1d00c8a53c250a59b12472ab1afe942cd40be69b4c95524dbd50), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xeb6ec4c6c8040c5979d8425c01340bd3ffe1d9bf47207ed7f21e8a887244ce65), 1.1s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/24e616fa76fed88bbb19e62f4a088e3d37275805adbce2926f90517eeaa38c78), 8.8s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/3a7307e98904e5f9020000431e78eda83154a200b4b05300fe28eef6f112bdfa), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c8b5908c88834e3ec883e95269870718327ddd6bd6a25f59a17d2e6eb57dcb6d), 5.4s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/55fe4c331d0b1b890d8ba4de36da84fa5e285d0aad206ba56f413b83e10b221c), 3.9s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/c0c7307e4259e074ba01dcbe23c78d992e94c2cf806efb4c0fe69591ea6e43d1), 5.3s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/d164e01c31bfbadfebd00fe5d28d50b0e9647ef35b09dea1e53c897fe39eac15), 4.6s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
