# The demo, run by GitHub against the live contracts

About every six hours GitHub runs `npm run demo` with the live site and the live contracts on
Stellar testnet, and writes down how it went. A failed run is not tried again and not removed.

**3 runs, 3 passed, 0 failed.** First 2027-01-01 09:58, last 2027-01-02 03:40 UTC.

| UTC | Result | Time | Log |
|---|---|---|---|
| 2027-01-02 03:40 | 9 checks passed | 30s | [log](https://github.com/Non19614/stub/actions/runs/53243305533) |
| 2027-01-01 18:12 | 9 checks passed | 33s | [log](https://github.com/Non19614/stub/actions/runs/53178568663) |
| 2027-01-01 09:58 | 9 checks passed | 36s | [log](https://github.com/Non19614/stub/actions/runs/53122407233) |

## The last run

- The live pool runs the code in contracts/discount
- Ada pressed once and has 7.00 USDC. The pool took it out of Blend in the same transaction ([transaction](https://stellar.expert/explorer/testnet/tx/79e1be6a2a5b3effe7ff13f6d305953c70c6b26d47bc4e539bd5dc08e08818aa))
- Her 10 shares are locked in a contract of their own, for sale 442
- The ledger refused him, and the stub is still Ada's ([transaction](https://stellar.expert/explorer/testnet/tx/cee3d1fb59de0a18f2a4650e9872595026c2d038db16d0d496cd1262509665dd))
- The fund paid 6.00. The lenders had paid 7.00, so they lose 1.00 ([transaction](https://stellar.expert/explorer/testnet/tx/e6df2464b6d8089e5185e6e807115eddf555a349cb82b4c1be34da70e977e3d8))
- Ada keeps 7.00. Had she waited, she would have 6.00
- Ben had 7.00 at once, and his stub paid 1.49 more ([transaction](https://stellar.expert/explorer/testnet/tx/8b8b53fb18fba2de2ad05e6495ff2714411de0829159e902c3da2c4b383564c6))
- Ben ends with 8.49. Had he waited, he would have 10.00: that is the price of cash today \(sale 443\)
- A second live pool pays 6.00 for the same shares, which suits lenders better

Every run, with its transactions: [demo.json](demo.json).
