# Gigsy bounty escrow

One Plutus V3 validator, `validators/escrow.ak`. Tested on Preprod; not yet audited for mainnet.

| Action | Who signs | Other conditions |
| --- | --- | --- |
| Fund | creator | Pay ADA to the script with an inline `BountyDatum { creator, deadline }`. |
| Award | creator | Redeemer names the winner address; an output pays it at least the locked lovelace; the winner is not the creator's own key. |
| Refund | creator | Validity range starts strictly after `deadline` (POSIX ms). |

Every spend must consume exactly one UTxO from this script, which blocks
paying two bounties with one output (double satisfaction).

The off-chain side is `src/utils/escrow.ts`. It reads the compiled script from
`src/bounty-contract/plutus.json`, so copy `plutus.json` there after a build.

**Known limitation:** the creator chooses the winner. Nothing on-chain stops
a creator from awarding a second wallet they own. An arbiter co-signature
would fix that if it matters.

## Build and test

```sh
aiken check        # runs the tests in validators/escrow.ak
aiken build        # writes plutus.json
cp plutus.json ../../src/bounty-contract/plutus.json
```
