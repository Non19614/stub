# The demo, run by GitHub against the live contracts

About every six hours GitHub runs `npm run demo` with the live site and the live contracts on
Stellar testnet, and writes down how it went. A failed run is not tried again and not removed.

**2 runs, 2 passed, 0 failed.** First 2027-01-01 09:58, last 2027-01-01 18:12 UTC.

| UTC | Result | Time | Log |
|---|---|---|---|
| 2027-01-01 18:12 | 9 checks passed | 33s | [log](https://github.com/Non19614/stub/actions/runs/53178568663) |
| 2027-01-01 09:58 | 9 checks passed | 36s | [log](https://github.com/Non19614/stub/actions/runs/53122407233) |

## The last run

- The live pool runs the code in contracts/discount
- Ada pressed once and has 7.00 USDC. The pool took it out of Blend in the same transaction ([transaction](https://stellar.expert/explorer/testnet/tx/8e8c09b257769e0750e0984459d4b668f149c18d3d177984c54deda70c74c333))
- Her 10 shares are locked in a contract of their own, for sale 418
- The ledger refused him, and the stub is still Ada's ([transaction](https://stellar.expert/explorer/testnet/tx/e65bcf0121852ff25cc0d2a5581fb174c47922256481d54164be64780e9e413e))
- The fund paid 6.00. The lenders had paid 7.00, so they lose 1.00 ([transaction](https://stellar.expert/explorer/testnet/tx/6990ef255865d1536571ae5a420f332c217b25b0185b58627f8c0fd1e55ef560))
- Ada keeps 7.00. Had she waited, she would have 6.00
- Ben had 7.00 at once, and his stub paid 1.49 more ([transaction](https://stellar.expert/explorer/testnet/tx/ba6f1c67749a5215e265e497bd6b00dbfec6229be81a5a13ca7f10e1048b7e31))
- Ben ends with 8.49. Had he waited, he would have 10.00: that is the price of cash today \(sale 419\)
- A second live pool pays 6.00 for the same shares, which suits lenders better

Every run, with its transactions: [demo.json](demo.json).
