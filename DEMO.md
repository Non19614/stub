# The demo, run by GitHub against the live contracts

About every six hours GitHub runs `npm run demo` with the live site and the live contracts on
Stellar testnet, and writes down how it went. A failed run is not tried again and not removed.

**1 run, 1 passed, 0 failed.** First 2027-01-01 09:58, last 2027-01-01 09:58 UTC.

| UTC | Result | Time | Log |
|---|---|---|---|
| 2027-01-01 09:58 | 9 checks passed | 36s | [log](https://github.com/Non19614/stub/actions/runs/53122407233) |

## The last run

- The live pool runs the code in contracts/discount
- Ada pressed once and has 7.00 USDC. The pool took it out of Blend in the same transaction ([transaction](https://stellar.expert/explorer/testnet/tx/73205f144d757b16657796756d1194e73a9f67e9970bfaec49db1d4f0d3f1f4a))
- Her 10 shares are locked in a contract of their own, for sale 404
- The ledger refused him, and the stub is still Ada's ([transaction](https://stellar.expert/explorer/testnet/tx/1d360cd8c78532483ccf5bddd17c43fbeaebebd7f836b0a195d1fc83fcbd76b4))
- The fund paid 6.00. The lenders had paid 7.00, so they lose 1.00 ([transaction](https://stellar.expert/explorer/testnet/tx/cb10e28082233713f387c45ee63cd1d7f2ca6d2041f27bbd28286357b2825f0c))
- Ada keeps 7.00. Had she waited, she would have 6.00
- Ben had 7.00 at once, and his stub paid 1.49 more ([transaction](https://stellar.expert/explorer/testnet/tx/447d35c281490b51a93d897ef549aef59995e766f4508b69b3521b956e6b7137))
- Ben ends with 8.49. Had he waited, he would have 10.00: that is the price of cash today \(sale 405\)
- A second live pool pays 6.00 for the same shares, which suits lenders better

Every run, with its transactions: [demo.json](demo.json).
