# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**1 visits, 1 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-25 14:23 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 1 | 1 | 0 | 40s, slowest 40s |
| buy | 1 | 1 | 0 | 38s, slowest 38s |
| buy with USDC from Arc | 1 | 1 | 0 | 48s, slowest 48s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Checks | Log |
|---|---|---|---|---|---|
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/70fd48552522744e1f7384fedf78c65a9abd9efb501a9666486a64aee31d25fd), 5.5s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/d3e27800f36bef13a9a63ade4461d03a110d46e1075f6265098eee0edaa49873), 5.3s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/779c296a4108e45de153ef1018fe09c983508eee215290c657efc01ca9df7df1), 4.5s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/6ca625ccee3b83388d8b841d1f39c205ce21b89544696392ce58542eb2161216), 5.0s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/347d08729762893e349fce4289788934ea50e7620e3e54e9ade2e71fd129eb81), 4.5s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/612f07a77970ea91a9408ad5cfcb22bc7b1b6533271b8a98941d75762c3fe3bc), 4.5s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/c11eb22647f5f1275b0446770627f131d81932784313b6848fff249e88ddc6f3), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/955b15b606eba843c85a8e6b6001cb3b87273f7aaa6051290cb64f5be4cf4923), 3.6s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/e0029b61b26c10e4426795c381f848dcbf28ac14b407666efd48e177144dc12a), 2.8s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/09a0b117923c6073d81306efa821828758bcab62b77b237fa5548f45b6989af3), 10.2s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/f3c646e1f77c85f50e51012511fbb883a05b2f8b0adb63399bf438f77b3eda77), 4.7s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/113bfc7fd05a6ac020e5f7971e89f090519ebcc9ec46a3892eaa1ef3d518e930), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/ea319059e03468890934c50aff4a8e3b9489426639e6e068bb4cdb2e2f6752b6), 4.6s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/309b4e09284def409a5e0972f35693d3bbc5ac547d5a8186aa9e3ec6826fb96b), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/b4d00f5db9d94d14278ae5b43ffcc9b1d6fc8a322e94082800a9dabd1ee4f539), 4.6s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/d4ecb1a8eca840e8fc73ee5f5234a812a41dc60231584a0c73247f804546769b), 2.8s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/c46fc98d5e5df3b56ca8775f107fe668e9fec676b3bd0368e45b6a0b96e54ab1), 10.1s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0xe211284984b74963544f8381e1c844e60375314e44047e509c868c79db8361bc), 4.4s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/7fd1e75a196c856754153710f2be9d2798b5eca8a12ee36744915b6d48d357c9), 5.7s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/a652544a559b104abcd4d8f5d7f2f1d77585a9175339d26f1fc5667ada6fce47), 4.8s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/bfd71885141f40b48ec045d99fc593f33700c149b09ca13767296fda43d6b3c6), 5.3s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/c2a75790a07fb831fb82e23637a03df6e07f004340a45c2e8875f39481cfeabc), 4.5s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/bbdfb6c85fc3ba49a80561175c93248fd8dac76fa35d7b7aabcf03df2f48b9ac), 4.7s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/b06fb1b376da58af19c1c118b94c09d2733bc7db0f67cfe0d14087e72ea66cb7), 4.5s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
