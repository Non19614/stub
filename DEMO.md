# The demo, run by GitHub against the live contracts

About every six hours GitHub runs `npm run demo` with the live site and the live contracts on
Stellar testnet, and writes down how it went. A failed run is not tried again and not removed.

**4 runs, 4 passed, 0 failed.** First 2027-01-01 09:58, last 2027-01-02 10:58 UTC.

| UTC | Result | Time | Log |
|---|---|---|---|
| 2027-01-02 10:58 | 9 checks passed | 29s | [log](https://github.com/Non19614/stub/actions/runs/53287447896) |
| 2027-01-02 03:40 | 9 checks passed | 30s | [log](https://github.com/Non19614/stub/actions/runs/53243305533) |
| 2027-01-01 18:12 | 9 checks passed | 33s | [log](https://github.com/Non19614/stub/actions/runs/53178568663) |
| 2027-01-01 09:58 | 9 checks passed | 36s | [log](https://github.com/Non19614/stub/actions/runs/53122407233) |

## The last run

- The live pool runs the code in contracts/discount
- Ada pressed once and has 7.00 USDC. The pool took it out of Blend in the same transaction ([transaction](https://stellar.expert/explorer/testnet/tx/f6d0ddbf92ba23fce537e0f3a4a979d68c6d081fe4776ba3707acc4715114efc))
- Her 10 shares are locked in a contract of their own, for sale 455
- The ledger refused him, and the stub is still Ada's ([transaction](https://stellar.expert/explorer/testnet/tx/5f9ebcaeca51a2ebd2e90e7ba5f8b6c7970064b87a7a00b933477bae43864b56))
- The fund paid 6.00. The lenders had paid 7.00, so they lose 1.00 ([transaction](https://stellar.expert/explorer/testnet/tx/7d63b446fc201b3a2b30a6be4e4999d5f9c8dc7401e6b8672d52f298f432ee45))
- Ada keeps 7.00. Had she waited, she would have 6.00
- Ben had 7.00 at once, and his stub paid 1.49 more ([transaction](https://stellar.expert/explorer/testnet/tx/e66c1931cbd7a2e6ed0f3e569d944f511a5879b84f56070c968e653329ab0eb5))
- Ben ends with 8.49. Had he waited, he would have 10.00: that is the price of cash today \(sale 456\)
- A second live pool pays 6.00 for the same shares, which suits lenders better

Every run, with its transactions: [demo.json](demo.json).
