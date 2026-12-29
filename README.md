# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**12 visits, 12 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-29 10:48 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 12 | 12 | 0 | 40s, slowest 44s |
| buy | 12 | 12 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 12 | 12 | 0 | 48s, slowest 49s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/4544eec732fd313373349357029f94ef23d415d01eea462879a85bf86a9be070), 3.7s
  - The test issuer approved your sale's own holding contract, 4.8s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/6f86d96673d7f2363608228156c0093ca24dda019d6901d0acbc07482f6b0b5b), 4.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/a173b34e3bbc5bf690380a7dd7603630594031e44ccafe960755a8c65d1aa97c), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/cccc1e655483d16fa9da0b6d9bb2e96ab9fc964f40b9661cdd86ba921553d131), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/55ebfeb4bbd1f40f893b2eaa0108c8e8abd182a80f552a861f6e1afde55c34ba), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/9495077fffdbd91ec8896bee7ae8820feb794fe77d8bfe3007ec0fd59aa66966), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/ede43cc7c1ca44eeebef37f5e17940939e43c57ba393d9f54a12bfc83140d8d2), 4.5s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/603a592a348e6ee6fbd9ac315f2f2ed5e76cf18818b5e5d591811935e14c0d70), 4.5s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/190facac216c9c58347b4c574e5acd06bfaed951ce3067d8066dc56e332d2f47), 2.7s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/d751387cea89d151c498752068f874ea433c75349cac534385fa23b65641c953), 9.9s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/fe4d5159eb194b18fc8fda3a226333079dfa0dc176393d62e46f1890a7d8a0ae), 5.4s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/23e560e0fcecf4901ddd820f2f4299a24c9accbb880750a443488983b1a8d304), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/bc7b2fc89a5e5100a38d18a73b3fecf8667963dbd4b343d5ccb8d6b79ec128a3), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/c5fa2af92388831a6544808d8d2cd45bd607456c6ef7508b304ac75434a947d2), 5.3s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/7bced2bdcf2a00dca64194863d26598c0719131965157675581a2eccfa04d0fb), 4.6s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/406637749d64c8b446fd480d466e06548b184a3681095d07b5706c0e8b486707), 3.4s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/39c02a4fb5c33aeb821a5c4caa0ac3d7a346597e4cc2f2eb745b0203f91d4613), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xfd99e9d7c52e0fb881f9eb4a732aad739a60f54ed5c7e2fe7797262f16bba45d), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/e7c8029b362826ff3cb1699e1a06a2c22b5a46e1297629966a5b388034c513bc), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/66d6436f65d6fa44adf23e84100d2bce589027e71873ce1f3fd896cd8227f07e), 4.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6d5bedcfead34a7ec667e44b22be82d9143f1f97e751c3aad74600da2b705395), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/ab435a143939340d0223c0afbcd2a65248b1078aec2838e4822e44f3411bad22), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/d0d8a619253b6b21e50f984e74d15488567673e68c884ab0bc17b9e26c6855ff), 5.3s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/37a36b375303f77c82013a7ce0a97197c08ba514166f2399f241ed3f67648406), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
