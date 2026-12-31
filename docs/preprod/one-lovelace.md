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

- [x] Write the [CIP-108 metadata](one-lovelace.jsonld).
- [x] Register a deposit return address and put down 1,000 tADA.
- [x] Submit [the actual parameter change on Preprod](https://preprod.koios.rest/api/v1/proposal_list?proposal_tx_hash=eq.d34b21f6c34e96fcd3ffb59f7f93e236bd1764afc42ca978db28afbcc54a8b74). It landed in epoch 334, block 5,595,647.
- [ ] Ratification and enactment under [Cardano governance](https://cips.cardano.org/cip/CIP-1694). Merging this Markdown file has no effect on the ledger.

The governance action ID is `gov_action16d9jrakrf6t0e5llkk0hlylzx673we90csk2j7xm9zhme3223d6qqp9unwe`.

## Performance review

Registration cost 174,917 lovelace in fees. Submitting the proposal cost another 267,449. Excluding the two deposits, the optimisation breaks even after **442,366 transactions** at the new minimum.

We have requested no implementation budget from the treasury. We have already done the subtraction.

## Acceptance test

[The judge](../../scripts/round2/judge.mjs) prices the bytes and execution added by the contract. The fixed fee cancels out.

| Result | Expected |
| --- | ---: |
| Lovelace saved per minimum-fee transaction of unchanged size | 1 |
| Lovelace saved on the leaderboard | 0 |
| Crowns gained | 0 |

I would like to thank the reviewers for catching the off-by-one error in my understanding of the competition.
