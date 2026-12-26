# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**3 visits, 3 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-26 08:34 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 3 | 3 | 0 | 40s, slowest 41s |
| buy | 3 | 3 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 3 | 3 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/93443cba37ccc2479b924745258c653d2ff4a9e901b4fbecf4fa1fbc4b6cffb3), 4.5s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/aa0ff949f27d529d3132bf09d39e59907ca1847bc4bb0b816c26eb12bb22dd8f), 0.1s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/27786bfaa6c887682ddfdbbf2ec6ad0a89942e06467c450d9f8d1c1467f81585), 4.6s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/40c3e2e09844b2e93d03e872a17cddc75fd0ae5f0e768f6fe69e32aca791a8ec), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/4b37c77cdbf0f9557ec03a1f35def55bfd47d70ca5b06135875db7141bc8ccc7), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/a8e14e3cba12cd3a0594d3050e3b797e74c8ef105cd19ea8d0cf8014b5728bb7), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/cbc0c7245fdf4fc2d23a027c8e62e1e53f5d993d47b2ffd1d96b0c482895f4d6), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/4d19230d9f1aa66db4d1ffc08911122f356a666ea31c6dc4f39bb80b2e0b77bc), 5.3s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/df5dec640ea01a465e14c00594d438a3802874fc06c489d7a184ef6ea1d4396f), 4.5s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/7c4b79298b914e9a1c09e0c47fdd67358b3138b7ede70faec1573a70f386bf6d), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/ed667b2281334074d2aae08b4316d2f96a0405d5fdf74852b536ca3f2e9a7001), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/95a37e794d26cd8d0c1b5d1612a4c157c1ba6946ca7f5ce7c23caa5814a439bc), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/d87d84ee7fe4dbd2f9726e853d83ee97f9fe8f76d6eac9050b9e79b9cf9070b8), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/df38021090d47fee51ff27d11fc043ba27c8c47d5542f475fd92efdb2266655d), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/668c132ad0d9c34aec74a676d6d0a2efec9793367c05530bd2cd0d85aba79bd0), 5.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/0c92bf4c763dadd8d73b260f319b67e44debee2fe1ae8103e3f75a3f2c9a4955), 4.5s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d0de42d580e1ca332d983322465bed7505691f78709571656e5bfbdf34c48976), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/0bfc5016302469041de42bf083f0eb9ad52ce3cb4fd6314baa440d1fce10e9ca), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xe72599ed813da2dd5ad2af57c0b7ef1274ca8db22b960f2e0df29524250b6028), 0.7s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/a823bb9d6b23e172ddc7de1e5acc792c6e93f97848ebfa35d7c8fa2158c2c523), 9.5s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/c1003b2504387bb129bab4f1e63b2e9441b46850ab0d444dfcb60e8d6997452a), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/514414bb664956a8fd5fad300e93e4450ee64d94a3b6ab3885b558653b42a127), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/949867005d8db4a15ab9d1e31907a6daf6fb5e93070a166def1b1f947b7278e9), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/0c35969721f64cf3755d5e6ca9525f46e0e38f5e95c5102171b0eb2df3e477d7), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/ac17682c5950995c35f20064262054861ee8bf819d1ee4d28d45caf27d7f18ad), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
