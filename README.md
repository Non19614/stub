# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**11 visits, 11 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-29 02:55 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 11 | 11 | 0 | 40s, slowest 44s |
| buy | 11 | 11 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 11 | 11 | 0 | 48s, slowest 49s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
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
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6fe566e29093a4ddb56df645752a2a7d56bc20c8803179dbae4fff5ef24c8d92), 6.8s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/505e125cab8b062b71a490cd21f0f10b3fa76774cb9d08a277364688732d1ff9), 0.5s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/9b57788e052e3154190a8a8e99e5cd1d1c679b9bd51ee2a8d55594cdb06c8eda), 4.6s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/d7cd9e492d6fcff54d1532bf168e63bc484d80fe060440acc0b4bfc0ad785328), 5.3s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/b83740609ebe4e38900133d76c92793a2a88bfb2ef13f12bf124a89e2e774328), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/465a23d5e9671964fb2cb2e5deec2a0957cefd2dcb8f579e13a25e150fa6a966), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/dcd3385be5f439d50a2320a6876f7d1d476830c7705115be509c5f560171d6b3), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/2cf36cc04d2fa059d395469484ab64be2253f560df3a0f8005c8b208dc5fddc7), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/ce136a5a972eae1f7ecbc79c588d4a82a9be8c613948dc48b85bc6a77dc3114c), 4.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/2ef2c966db0c65bdd954cbbb3e94a693d8d5d88414b9d4adceec0b97cd022f7d), 3.1s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/d0a31a32a719d135a380ca0478f68b25d1af786cfd0f62908f0750c2e40d9d1b), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/0f08e662ae932285d94215d6b77c17307fde0f32a9ec1fd9cbbeb3f1d0cf4ef6), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/4d7d314c2cac7817f038309ae87ee016411079c264863467678d18dc150e50b9), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/58e67a02400d96b2b7f324237e818b5aff72ae1f684bf188faff8ae0d775dff8), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/f3916e1bfcb94de8509218eabf4e110eb20b15eeebf6e471ab068dd605383b11), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/4a2595d26994f23a98e256dbcbd4d93e56676ec189bce9e1a8da362cd819c2e4), 4.6s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/545352ec190e7d3941b613cf02ade39debaa5612e1b00a141898d3014a4ccf1f), 3.1s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/560d86b1ab0c0e8c0d8a03fecc3946d7a03196b7149f1bdd7ace8a6f7cd9ef11), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xc1f2ac3eb6c2170f2d77cec11bec5d107447e058cf79b89d98ab1347f9157828), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/35b3f0f4c18217a2322b807d9bfe897d328d79abbbd836f1c19b66590d456ab3), 6.1s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/d84fd6114c36297860b221492b33f0345ef395c75064a635c64fa0ee2d291ae4), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/6dcb13fe84cc12c85c2ffb8550b797d5aa888053610544072e3b061c7bc50e26), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/5adbfeb610380a526352b82d95a764918da76684e60890b57af9b871d7fed0a2), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/8af8fbe3131e8184f188430f062a210cc570887347bd49ffbf3aaa53fb4c8f4b), 4.6s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/2e40512fb6fbb1a01bdebff738dd0c113c151fd23683ed55be5ab631a10371a0), 4.6s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
