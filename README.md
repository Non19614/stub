# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**2 visits, 2 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-26 01:51 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 2 | 2 | 0 | 40s, slowest 41s |
| buy | 2 | 2 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 2 | 2 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/e4f1aad43895f551acb35268b037a3f5dff162d826cc78ffaabfdf1395bb8f3a), 5.3s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/65682cde1cc1e612923941b5f9d3a96f54e3fd7003b235b6d640c8924bf4c3e1), 5.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/1f38626f10c9d33ef34b6bde717e2425e2fddd27b65f746a4aa9ed813be2e070), 4.6s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f3416af0cfc254ab4e6fd02667cc6c55a0149229e6574321f27ea04d64f2fa1a), 5.2s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b7c8f256e82f18da165344ebc9c92ec4e4c7999a7275a3e892b5eb315adb2906), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/8589c19dd43e0bf49abc4384d07202a3aa82e2af71dfa9622fef33b529b10247), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/5052e677691eb2e4f518079967056684e04414be41ced40e05e74cb04671f015), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/8a9433e48f95c8a3532787d80e01a4bafc77d10fdc613d1f91d0298bcc617cd5), 4.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/139fa7ca180134bb2263fd42428ecb7cebf4af5289c0915a4f25d7a4d024adff), 2.3s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/95c9f6075730521c04206987e3119137abf87ce2cb42c3fd9dd1b80fcb059f1a), 10.5s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/76d01e4e7ef6484289de8efa859043845fe2ee99de313b9dffa2c5cf4a9a5d9e), 4.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/1879c291919a6c46a9bdaa1f6ec901396a8d82c2bea8b6f718216aa0d0de4c7c), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/6ae3c57b7e50d6888c4449161e7b11f32c6ad21f9e7a02f0860220ad598948f8), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/7c0cf9d32fcc105410f7e90da71f019f0b3615b6de8657c581808e2426b9d77f), 5.4s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/ecb7f40b1cae219e4de469f4ab7fe765cf4f45954756d42ee64a0c544a8debb9), 4.4s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/2a9db11707de66e02ab5d3a263a5868787e257873bb17d95f47397543d3f5428), 3.0s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/8eadae268487d78aaca567b01609f094004359cf4c1dac4535d2c750c70140a5), 9.9s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x32db244fc554a7084c4a0a2e1ac0fcb82227be10bf9ec753378b566026eab90b), 0.7s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/360509b79bf6bb265857779f49523565a51e4652327b32f30bf75336d3bcda19), 9.5s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/4d9081b4d49537182bb84f668dc73ef863d76d7807b04aae84e9f8348d09f752), 4.6s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6ec50bed9a439b5eb05f6112fe77eeec0201255b66ba103a5ac833715e52795c), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/b5d76bbb031cb253c0738b36393a57f848100b278532a34b64e431ac1b1e071c), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/2ecad860b12fcc65dc2dce18a3ad0e8234092a16fbc7492d2c8cc911060dc8b6), 5.5s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/d8c6ac96435e088cb309f12acfe99bc409ed604923d14ce2b181a80f761aacd2), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
