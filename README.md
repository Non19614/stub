# What a robot found on the live site

A robot opens the live Stub demo in a new browser, sells, buys, and buys with USDC from
Arc. Then three browsers trade with each other: one sells on its own terms and two bid.
Then it sells in a fund that lets out 40 shares a quarter, and waits for its clock. Last,
it sells to the lenders' pools in one press, and has the fund behind the main one pay 100%, 80% and
60% of what it said. It also puts money in a pool and takes it out.
It checks the result with the contract, not the page. A failed visit is not tried
again and not removed. Everything is on test networks, and the robot is ours: these are
not customers.

**18 visits, 18 without any fault, 0 with one.** First 2026-12-25 14:23, last 2026-12-30 08:38 UTC.

| What it does | Tried | Worked | Failed | Usual time |
|---|---|---|---|---|
| sell | 18 | 18 | 0 | 40s, slowest 44s |
| buy | 18 | 18 | 0 | 38s, slowest 39s |
| buy with USDC from Arc | 18 | 18 | 0 | 48s, slowest 49s |
| sell to another visitor | 6 | 6 | 0 | 67s, slowest 83s |
| sell in a quarterly fund | 6 | 6 | 0 | 258s, slowest 285s |
| sell to the pool in one press | 5 | 5 | 0 | 80s, slowest 81s |
| sell at a discount, the fund pays 100% | 2 | 2 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 80% | 2 | 2 | 0 | 30s, slowest 30s |
| sell at a discount, the fund pays 60% | 2 | 2 | 0 | 25s, slowest 25s |
| lend to the pool | 5 | 5 | 0 | 24s, slowest 25s |

## Every fault

None so far.

## The last 60 visits

| UTC | Sell | Buy | Buy from Arc | Sell to another visitor | Sell in a quarterly fund | Sell in one press | Discount, 100% | Discount, 80% | Discount, 60% | Lend | Checks | Log |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-30 08:38 | [sale 234](https://stub-puce.vercel.app/sale/234), 39s | [sale 235](https://stub-puce.vercel.app/sale/235), 38s | [sale 236](https://stub-puce.vercel.app/sale/236), 48s | [sale 238](https://stub-puce.vercel.app/sale/238), 72s | [sale 239](https://stub-puce.vercel.app/sale/239), 260s | [sale 241](https://stub-puce.vercel.app/sale/241), 80s | [sale 242](https://stub-puce.vercel.app/sale/242), 29s | [sale 243](https://stub-puce.vercel.app/sale/243), 30s | [sale 244](https://stub-puce.vercel.app/sale/244), 25s | ok, 25s | ok | [log](https://github.com/Non19614/stub/actions/runs/52713388135) |
| 2026-12-30 07:10 | [sale 222](https://stub-puce.vercel.app/sale/222), 42s | [sale 223](https://stub-puce.vercel.app/sale/223), 38s | [sale 224](https://stub-puce.vercel.app/sale/224), 48s | [sale 225](https://stub-puce.vercel.app/sale/225), 67s | [sale 226](https://stub-puce.vercel.app/sale/226), 285s | [sale 229](https://stub-puce.vercel.app/sale/229), 80s | [sale 230](https://stub-puce.vercel.app/sale/230), 30s | [sale 231](https://stub-puce.vercel.app/sale/231), 30s | [sale 232](https://stub-puce.vercel.app/sale/232), 25s | ok, 25s | ok | [log](https://github.com/Non19614/stub/actions/runs/52700618729) |
| 2026-12-30 04:22 | [sale 198](https://stub-puce.vercel.app/sale/198), 40s | [sale 199](https://stub-puce.vercel.app/sale/199), 38s | [sale 200](https://stub-puce.vercel.app/sale/200), 48s | [sale 201](https://stub-puce.vercel.app/sale/201), 67s | [sale 202](https://stub-puce.vercel.app/sale/202), 215s | [sale 203](https://stub-puce.vercel.app/sale/203), 81s | not tried | not tried | not tried | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52678308252) |
| 2026-12-30 03:30 | [sale 192](https://stub-puce.vercel.app/sale/192), 37s | [sale 193](https://stub-puce.vercel.app/sale/193), 38s | [sale 194](https://stub-puce.vercel.app/sale/194), 49s | [sale 195](https://stub-puce.vercel.app/sale/195), 66s | [sale 196](https://stub-puce.vercel.app/sale/196), 275s | [sale 197](https://stub-puce.vercel.app/sale/197), 80s | not tried | not tried | not tried | ok, 24s | ok | [log](https://github.com/Non19614/stub/actions/runs/52671390990) |
| 2026-12-29 23:57 | [sale 183](https://stub-puce.vercel.app/sale/183), 40s | [sale 184](https://stub-puce.vercel.app/sale/184), 39s | [sale 185](https://stub-puce.vercel.app/sale/185), 48s | [sale 186](https://stub-puce.vercel.app/sale/186), 67s | [sale 187](https://stub-puce.vercel.app/sale/187), 255s | [sale 188](https://stub-puce.vercel.app/sale/188), 79s | not tried | not tried | not tried | ok, 20s | ok | [log](https://github.com/Non19614/stub/actions/runs/52641298696) |
| 2026-12-29 17:56 | [sale 154](https://stub-puce.vercel.app/sale/154), 42s | [sale 157](https://stub-puce.vercel.app/sale/157), 39s | [sale 158](https://stub-puce.vercel.app/sale/158), 48s | [sale 160](https://stub-puce.vercel.app/sale/160), 83s | [sale 161](https://stub-puce.vercel.app/sale/161), 244s | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52579920503) |
| 2026-12-29 10:48 | [sale 134](https://stub-puce.vercel.app/sale/134), 43s | [sale 135](https://stub-puce.vercel.app/sale/135), 38s | [sale 136](https://stub-puce.vercel.app/sale/136), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52504290171) |
| 2026-12-29 02:55 | [sale 131](https://stub-puce.vercel.app/sale/131), 42s | [sale 132](https://stub-puce.vercel.app/sale/132), 38s | [sale 133](https://stub-puce.vercel.app/sale/133), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52436781389) |
| 2026-12-28 19:58 | [sale 128](https://stub-puce.vercel.app/sale/128), 40s | [sale 129](https://stub-puce.vercel.app/sale/129), 37s | [sale 130](https://stub-puce.vercel.app/sale/130), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52373863677) |
| 2026-12-28 08:53 | [sale 124](https://stub-puce.vercel.app/sale/124), 41s | [sale 125](https://stub-puce.vercel.app/sale/125), 37s | [sale 126](https://stub-puce.vercel.app/sale/126), 49s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52260613417) |
| 2026-12-28 01:28 | [sale 121](https://stub-puce.vercel.app/sale/121), 43s | [sale 122](https://stub-puce.vercel.app/sale/122), 38s | [sale 123](https://stub-puce.vercel.app/sale/123), 47s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52202449699) |
| 2026-12-27 16:41 | [sale 118](https://stub-puce.vercel.app/sale/118), 44s | [sale 119](https://stub-puce.vercel.app/sale/119), 38s | [sale 120](https://stub-puce.vercel.app/sale/120), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52139277802) |
| 2026-12-27 09:30 | [sale 115](https://stub-puce.vercel.app/sale/115), 40s | [sale 116](https://stub-puce.vercel.app/sale/116), 38s | [sale 117](https://stub-puce.vercel.app/sale/117), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52088389518) |
| 2026-12-26 23:06 | [sale 112](https://stub-puce.vercel.app/sale/112), 39s | [sale 113](https://stub-puce.vercel.app/sale/113), 38s | [sale 114](https://stub-puce.vercel.app/sale/114), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/52022426362) |
| 2026-12-26 15:21 | [sale 109](https://stub-puce.vercel.app/sale/109), 40s | [sale 110](https://stub-puce.vercel.app/sale/110), 37s | [sale 111](https://stub-puce.vercel.app/sale/111), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51967367213) |
| 2026-12-26 08:34 | [sale 106](https://stub-puce.vercel.app/sale/106), 40s | [sale 107](https://stub-puce.vercel.app/sale/107), 37s | [sale 108](https://stub-puce.vercel.app/sale/108), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51922475549) |
| 2026-12-26 01:51 | [sale 103](https://stub-puce.vercel.app/sale/103), 41s | [sale 104](https://stub-puce.vercel.app/sale/104), 38s | [sale 105](https://stub-puce.vercel.app/sale/105), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51880023867) |
| 2026-12-25 14:23 | [sale 84](https://stub-puce.vercel.app/sale/84), 40s | [sale 85](https://stub-puce.vercel.app/sale/85), 38s | [sale 86](https://stub-puce.vercel.app/sale/86), 48s | not tried | not tried | not tried | not tried | not tried | not tried | not tried | ok | [log](https://github.com/Non19614/stub/actions/runs/51799080545) |

## The transactions of the last visit

- **sell**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/6ad9aba04cd247f20c23184cd5a8244a450b3aea57c8c60d8dd5c59d64d27af0), 3.2s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/92ff63ce3be1ab109c72f0eea1b4e07b5d2246749619b6cfd3973b4b4003acc5), 0.0s
  - [You locked your 100 shares](https://stellar.expert/explorer/testnet/tx/0fd75a06b90915be4856ce2310db9d91b11e59dd1d893ced7f694026d37a63d2), 5.5s
  - [Test buyer 1 bid 75.00 TUSD](https://stellar.expert/explorer/testnet/tx/91e8685f355c219d018ecb475fdef8a89067f57762c195d7c7429c055b403b79), 5.2s
  - [Test buyer 2 bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/d3976f9ed1feaa4821812c6e4effdba4ea0ee87cbf9e1d2b308cefebf40c4618), 4.5s
  - [You accepted 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/c8637abd6ef78e730bb048520ac00f3251ad85128bd16c65466e7f9755f324cf), 4.7s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/dae4ae61a6dcde092908cdb86d97a1219bda2fa6b376affb05e804e30dabc342), 3.8s
  - [Test buyer 2 cashed out the shares](https://stellar.expert/explorer/testnet/tx/f917e903c8ccd608e2ad739e45346d85c522ca78be6264637759bb1f8aa7e689), 5.2s
  - [9.99 TUSD reached your wallet](https://stellar.expert/explorer/testnet/tx/2bb9c36935f4538009fc76e6e05557d4eeee839834e3eee1736f8b2f285f117a), 4.0s
- **buy**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/a3b9d2e3afe71d4817f8cd8e1b3931b42810d336caef4df5f65070d9bf90e035), 3.5s
  - [The test seller locked 100 shares](https://stellar.expert/explorer/testnet/tx/f64d729f17937ee5d97165dc43568f1482dd5363b1fc9398479cc1c1dd6b4217), 9.8s
  - [You bid 80.00 TUSD](https://stellar.expert/explorer/testnet/tx/02bc4e624c05c5b8ac2826746f1f6bed091af8d96ef4c41f458f0d4c10478b9b), 4.9s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/55c74a71ce7445d42cf537bfd02f74e612205a927898ad6c1b7c25cbf641a4a8), 4.7s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/0b5f6bc7e90d44f3b7a53c621056eabf13c0203634eef25787e7797f3c3b2265), 5.2s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/d1ce1b8068ee62ed8b04831362ae3e66905eb33db98917f07625a2522a754003), 4.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/5e8bd4b401f582ce3d589010234f8da606451230aaaf83ff6734ab546f0d3236), 4.9s
- **buy with USDC from Arc**
  - [You have your test cash](https://stellar.expert/explorer/testnet/tx/538d0290fa6fc6a6258abcb97811bee796da7b003025b6670b0bf22b1e020eaa), 3.3s
  - [The test seller locked 0.1 of a share](https://stellar.expert/explorer/testnet/tx/5644ec3c9c13e7df7d09ea6e128bae3fab8fa265d64fef83257b91a44eb1a531), 10.1s
  - [0.08 USDC left Arc, another chain](https://explorer.testnet.arc.io/tx/0x12d3c4b3050b84f96713bcb07ab63d35246304dacff1456f3216246bb7479d25), 4.8s
  - [It arrived in your wallet on Stellar](https://stellar.expert/explorer/testnet/tx/b8789530af035b497025f0c62572b2d927d79fdbe089fabb0fdd4be566fe08ab), 4.8s
  - [You bid 0.08 USDC](https://stellar.expert/explorer/testnet/tx/4417baa8484e9461ffe5a43feeedca12f5cc001310a59cec0415f98d8fbdf70b), 4.9s
  - [The test seller accepted your bid](https://stellar.expert/explorer/testnet/tx/5a1796a24a0847e15b15b2158af6560285dc188acab5665b47a445c0540fed59), 5.2s
  - [The test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/1847c5136a4390bd86bf77ed4375473b5647ec3bd338a50ce287e1795a07d934), 4.4s
  - [You cashed out the shares](https://stellar.expert/explorer/testnet/tx/0f6636b266a90157fe690c83bc47a1ed6a1816dcd388f14a9bd32a4bab5d01d6), 4.8s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/84ad13e93427941f4ffc9fc0dbd0d3449467c1cd44d86ad9cc59121b630ce657), 5.5s
- **sell to another visitor**
  - [You accepted 82.25 TUSD](https://stellar.expert/explorer/testnet/tx/5c52eaa8bfe6c9efc80ca30932c15948ee9aaee880af91d5c14518cd10c64b64), 4.1s
  - [Test fund opened at 100%](https://stellar.expert/explorer/testnet/tx/4c78c8f6acb08854f87c2126459fc855c18dfe4bbfc11b606751daf8ec428bbb), 5.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/c9321ab231e4990adcd8f49140ae21240e0e6050a904c6b2812295ce3e3ca0db), 4.8s
- **sell in a quarterly fund**
  - [You accepted 82.00 TUSD](https://stellar.expert/explorer/testnet/tx/e899aa2271727b4116b55c7c2e473d1a92e456efb09d67fd821c36cb79b4203a), 3.2s
  - [The money reached your wallet](https://stellar.expert/explorer/testnet/tx/26bb646f759989a8679043904cbb33ad1d7a442f4ecd325232de3555653945b3), 4.8s
- **sell to the pool in one press**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ae33e93a866ad4f448bdc28a0dba6ef1441017cf254ec46a271aeb12febf4c21), 6.0s
  - The test issuer approved your sale's own holding contract, 0.0s
  - [You sold 10 shares for 9.60 USDC](https://stellar.expert/explorer/testnet/tx/97e0b6ee1328073d4cda6c8d9de4d753490643d1989462db3e2af2387c1fc70f), 4.2s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/031e0c8954f47fb498669e842a9f5396668dd2983181a98a9047b4fcadf14786), 3.3s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/9b7da07867db46f8b6177997ac1a0629d977eb6e7dd32e38a1bd7942b43a46e5), 4.8s
- **sell at a discount, the fund pays 100%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/553eae8a2b4909f2407298360810910ad0a87a2403660e2cb9993f0445e00670), 5.3s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/e45b1762243f3083ee16f8c87b9a5bc24b3230af3c792a0772d2e5d819f0f55e), 0.4s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/b10e7c9c201c618a0e5c3169fd90ba4af4474518e45c9555b64399e8e14db1ed), 4.9s
  - [The fund paid 100% of what it said](https://stellar.expert/explorer/testnet/tx/0e40fc4b386771c24ba078cdd96ec1d2b8bf369e71fbd4599c74faf26d601d3c), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/6814f9f65bbe616b17c49cc8ccd9bd3436b840c01bc6d68a7f81422a61a115e5), 4.9s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/4aaf5f732f1b84754b097986d8a253e69104f6326e693977aa728f78e374fc8a), 4.8s
- **sell at a discount, the fund pays 80%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/5de3a0d397a8247548881be283dc8ab9b1436bff311ffd6c9bfbbe95a991b619), 6.0s
  - [The test issuer approved your sale's own holding contract](https://stellar.expert/explorer/testnet/tx/508afbefc3556339ef52d96263784cbc9a1aaca6959f3bc5100b273ef8c37347), 0.4s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/aa393ec37b61329ef2889e1e3824e2d2418c3ebf076791a5197c126f9212ed59), 4.9s
  - [The fund paid 80% of what it said](https://stellar.expert/explorer/testnet/tx/cf0f2458b254cda07f7913884bebc9a8b9f29ee04433f68aae775972ea53aead), 3.8s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/77ccaa4fe99184d8439e9995af70c9e76248398bf688e703d04830735df0d4c3), 5.7s
  - [Your stub reached your wallet](https://stellar.expert/explorer/testnet/tx/43cc61f368f12a6d326c45f23862185ad0cc6c011810787a1cffe7aa2494ead0), 4.8s
- **sell at a discount, the fund pays 60%**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/ba65ec9f8de8dd335be4a132477dcb75e6c2867ec358f35b4c3102ef8cff16e2), 5.9s
  - The test issuer approved your sale's own holding contract, 0.8s
  - [You sold 10 shares for 7.00 USDC](https://stellar.expert/explorer/testnet/tx/4c52802d45a37f033c303d1f36b3cd3011c03e15dba1febc51ffa119c76abe29), 4.1s
  - [The fund paid 60% of what it said](https://stellar.expert/explorer/testnet/tx/c2c7ed3d495e37a115fb044763a544058f2639f90af99388442f1e65be8acf8d), 4.5s
  - [The fund paid the pool](https://stellar.expert/explorer/testnet/tx/b3a7232b6ebed20acf55d3deb387c4eb6fd129e81725ccf4da37c14ca8865811), 4.9s
- **lend to the pool**
  - [You got 100 test shares](https://stellar.expert/explorer/testnet/tx/b1bf7ebc1539efa88e235e2b8f01db095f5c68f8725d29fcdb86fd4839b520fe), 5.3s
  - [You got 10 test USDC](https://stellar.expert/explorer/testnet/tx/a9fee3a3637dc0b4b500bbe690dcb731de2a29952e362c786843ad95365c03cd), 5.3s
  - [Your 10 USDC is in the pool, and in Blend](https://stellar.expert/explorer/testnet/tx/ca1d58a70fc590e76e54a62ed7be08d0817660fec16354d7e3a4de038098e19c), 4.8s
  - [Your money left Blend and reached your wallet](https://stellar.expert/explorer/testnet/tx/5c49622156361ef5d6c49b43318c6869b0aec200a46f61c70719ac7e5d0576f7), 4.8s
- the live contracts match the source: yes
- no record is about to be archived: yes

All visits, with every transaction: [visits.json](visits.json). The robot: `scripts/visit.ts`.
