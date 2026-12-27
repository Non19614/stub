# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**6 visits, 6 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-27 09:30 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 6 | 6 | 0 | 40s, slowest 41s |
| buy | 6 | 6 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 6 | 6 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/b02b9c971ccdab4ac118af209974794267012728eb33a8a5e881ce6eea66576f), 5.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/ca7016f9575bcd2233ca2196b33501caac7194909581f49e1130196d344a64eb), 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/157041de7663a7601e465c2facf231cac13e2a97af4d1cae6e77088f3d284a90), 5.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/cd5bfb1a42af34e45523b4412da99df676b1b4812904852a0e5db3b658f1410d), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/af33e673d16445a9b309fbab8dd09faefc831c07c94a74725d2efd14ef9c6f06), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/4e1c59c2e7293d0674e949174a484668f17ea29da8b839d177cbc498696b04b6), 4.3s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/0f42db82b9bfbdc0fe3ec79deb08fb938ab0402fa1b20696f0b4b6529ee6522f), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/ff98c9d9e225456270f7c92ebc65e182e4868df504335026b297521d408309a2), 4.5s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/33bbac3518759eecf7d79ea632a07549522ed4bd3f7d0352237b7af4732d9ef8), 4.3s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/dcbf8bb16b755fad0d520aea6f90da6cf13d8d8537726336f72da6662bd9a86f), 3.1s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/973553704d7f0058a3823fddfdd365ebbeb3d05c7ed7ed63a4c986ed9e39fe73), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/14ac51bf2f46172c2d12f4e9b4834cabde17f9f4e11ad5a483fd09bd05cc24f8), 5.5s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/aee0dad4e1c88d0e2cbc497a7e1bfcdf1a7af4d182d8c92b1a94111b5e4705d8), 4.6s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/533764834137b65090bb7f8c84c3885c6f927707e4c2476c3669ead6d810873d), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/c19d3776eacdcdf5c5e1d93b9c0033e7e8425f4b6e7de6c7b9715721353c5d15), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4b03715218dbba916361ed9c06cee31bffdf4f8fbda1ed88f1bad7e7698eebd3), 4.5s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/8f4212400080af50b18a27b7e9ddcc910a55a1a8545496e275411dcab0cc832e), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/b919f41c9f1ce200e627029af20942bf57c1d67f44582b1c46816d32e2c6b9ae), 9.2s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x0aa045c54b85524b812c0abe89f08bf72fcbb9ba1b020b27eb0b3bfcabdb40e0), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/5a92cc65faffc1979185d133f6b21c7370cdbf081df2355e143f699f0e51efb4), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/3cf95af6e3356b006c3db26ff6e87676e095d8d844d86b64c378712dcd195613), 5.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6da1bc530e5bc31976fac7bbd4dd8afca737fd8a913f279b826c7aad42c2304e), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d55b01a617a432d7435735d994bf7145bcc829fd681ee9a39f21c3d414574f32), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/bae443f10f589879a7001c1d8f66714ea28c069de1cd6d1de6c6f966dae90fec), 5.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/946b54d90e62d90af5cd34421ee0cc891659eee0d439137179ff54bce8561316), 3.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
