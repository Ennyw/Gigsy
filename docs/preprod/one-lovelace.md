# The One Lovelace Act

A non-scoring entry for [Gigsy Round 3](https://github.com/Ennyw/Gigsy/issues/78).

I spent all evening trying to remove one byte from my validator. By morning it was clear that the smaller change was to Cardano.

## Proposed algorithm

Let **n** be the minimum transaction fee in lovelace. Return **n − 1**.

The subtraction runs in constant time. The governance process runs in epochs.

## Implementation

On **Preprod only**, change one protocol parameter. Lower the fixed fee, `txFeeFixed` (also called `minFeeB`), from 155,381 to 155,380 lovelace. Keep the rate at 44 lovelace per byte and leave all other parameters alone.

| Same 300-byte transaction, no script charges | Minimum fee |
| --- | ---: |
| Today | 168,581 lovelace |
| If enacted | 168,580 lovelace |
| Savings after a million transactions | 1 tADA |

A wallet that keeps paying the old fee will generously decline the discount. That makes this a way to check which clients pick up new parameters. It also creates a one-lovelace discrepancy with mainnet. Preprod operators might reasonably prefer exact parity. Reverting would require another governance action.

## Dependencies

- [CIP-108 proposal metadata](one-lovelace.jsonld) and a 1,000 tADA governance deposit at the [epoch 334 parameters](https://preprod.koios.rest/api/v1/epoch_params?_epoch_no=334).
- A funded, signed Preprod proposal transaction, followed by ratification and enactment under [Cardano governance](https://cips.cardano.org/cip/CIP-1694). Merging a Markdown file has no effect on the ledger.

## Acceptance test

[The judge](../../scripts/round2/judge.mjs) prices the bytes and execution added by the contract. The fixed fee cancels out.

| Result | Expected |
| --- | ---: |
| Lovelace saved per minimum-fee transaction of unchanged size | 1 |
| Lovelace saved on the leaderboard | 0 |
| Crowns gained | 0 |

I would like to thank the reviewers for catching the off-by-one error in my understanding of the competition.
