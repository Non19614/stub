# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**4 visits, 4 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-26 15:21 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 4 | 4 | 0 | 40s, slowest 41s |
| buy | 4 | 4 | 0 | 37s, slowest 38s |
| buy with USDC from Arc | 4 | 4 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/20f0f08f4ed42ea9d0cf81007786d6a42a5283dd2ae240270a39ea5a5f7329ec), 4.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/d7ec2a45b52f98fbb9287c9295cf0fa26c756a3feeffcaf0316ca75fa1719b1e), 0.2s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/aa2afe87244a211a39aab73934fab6fb5cd726912c087f3ad88d3fbc89e8e0e9), 4.8s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/9ea5f24efa4496b7339012741a9e35ab28bd9b3dd737c9edfbb59e710dec97f0), 5.4s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/6f77a4971aae1ae2369db83d86bee980af668edbe8e07bfac245455dc21b1aa6), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/db5b564ec06a6e8942b68cdf6570966f5e38c140cf3959fd0af44c1ab2be3789), 4.8s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/fa3cc1e7d5c8393901c502fbdc3754f835619faa580f73d7bf30d8b59629e2a5), 4.6s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/d5369005a27487fc4770dfbb12e3ad3a253c2aff8a9a486229c34dccbd2a5f2a), 4.6s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/c81cf12f9acb763193ea994db3306050c4197f6d353b0119049a07ebf6cbff84), 4.8s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/a47f06dcef2b5421930bbb3e7ab2098d0b541da02ee963fcb016fc8fa9637358), 2.9s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/3b454f36585eadc12969971fc3c8fa87cd9fa964b3ff5dafff7301048a04bce7), 9.4s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/a3b86b46a8f032321cc17b0a6cd286852c38a6161ad0937a3046f3c087175ff0), 5.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/c3c13124b2968f2988d97fd92b4fa14dab3dcaa2edc1dca39d769b12d03d9ba4), 4.5s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/d1e7f682c6b1494bfc500ff98aace125f86be320a7a6fa5a5249d80136d57c3f), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/9a703e03c96ac857563828cbfa3b7d07b9f0b1a3841e6ec743156f6bf86f9a46), 4.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/ae834aa5c26ecfa20f52e7de0d557f625e22f43d7c02802df971230aa568faa1), 4.9s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/5d6a486918307823319079c2bf631106402d97e65b62ddceb9003e3279308f20), 2.9s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/537eb6f3c9a1c7ade1fe2a30ded005d8e5d4bb4cba504324b0469551f0b62878), 10.0s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xeaad1b5466db0d7ccf735cd0e0bea6d0b8cb03dbc0abd59f1b8ec4f34a6a4936), 4.5s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/77983c4f46fb3317a500f3d14b7eccc105d2aacda3906c8300da64176887dd80), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/7cd5af026b5870f48f08ddbec5dd46031e6271787f0b785003b6c94f48f8ba20), 4.9s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/361e870e71f411e508565f6f03e3b8538ce38837a8340130332cba8205a41619), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/009fb8b37ef319c6a70ce7e755c4130a0878acaf42679d4470d18c6c439dcbed), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/1973da3ede21c78756f4623606ff0ad550a62291024c989d850d0aa587960973), 4.9s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/e56a017a69feef0b3341f7e99aae7c54b90a1644ea79f2742bc9ce1ecc431c10), 4.8s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
