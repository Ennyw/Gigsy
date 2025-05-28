TITLE: Select Wallet from Seed Phrase - Lucid Evolution - TypeScript
DESCRIPTION: Selects a wallet for interaction using a BIP-39 compliant seed phrase. This method derives the necessary keys from the seed phrase, allowing the `lucid` instance to perform wallet operations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const seedPhrase = "your seed phrase here ...";
lucid.selectWallet.fromSeed(seedPhrase);
```

----------------------------------------

TITLE: Set Address on Builder (Effect) - TypeScript
DESCRIPTION: Method to set the address for the transaction output being built. It takes a CML.Address instance and returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputBuilder.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const withAddress: (
  instance: CML.TransactionOutputBuilder,
  address: CML.Address,
) => Effect.Effect<CML.TransactionOutputBuilder, TransactionOutputBuilderError>;
```

----------------------------------------

TITLE: Instantiating Lucid with Maestro Provider (TypeScript)
DESCRIPTION: Initializes Lucid Evolution using the Maestro provider. Requires the network name and an API key obtained from Maestro. Includes an option for turbo transaction submission. Configures Lucid for the specified network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_3

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Maestro } from "@lucid-evolution/lucid";

const lucid = await Lucid(
  new Maestro({
    network: "Preprod", // For MAINNET: "Mainnet" (1)
    apiKey: "<Your-API-Key>", // Get yours by visiting https://docs.gomaestro.org/docs/Getting-started/Sign-up-login
    turboSubmit: false, // Read about paid turbo transaction submission feature at https://docs.gomaestro.org/docs/Dapp%20Platform/Turbo%20Transaction
  }),
  "Preprod" // For MAINNET: "Mainnet" (2)
);
```

----------------------------------------

TITLE: Convert ProtocolParamUpdate to JSON String (TypeScript)
DESCRIPTION: Converts a ProtocolParamUpdate instance into its JSON string representation. Returns an Effect yielding a string or a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_56

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<string, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Converting ConwayFormatTxOut to JSON String in TypeScript
DESCRIPTION: Converts a ConwayFormatTxOut instance into a JSON string representation. This method returns an Effect that succeeds with a string or fails with a ConwayFormatTxOutError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_21

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.ConwayFormatTxOut,
) => Effect.Effect<string, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Convert to JSON String (Effect)
DESCRIPTION: Method toJson of StakeVoteRegDelegCert. Converts the instance to a JSON string wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeVoteRegDelegCert.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.StakeVoteRegDelegCert,
) => Effect.Effect<string, StakeVoteRegDelegCertError>;
```

----------------------------------------

TITLE: Delegate to Stake Pool - Lucid TypeScript
DESCRIPTION: Delegates the wallet's stake to a specific stake pool identified by its pool ID. Creates a new transaction and completes it.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .delegateTo(rewardAddress, "poolabc...")
  .complete();
```

----------------------------------------

TITLE: Implementing CIP-0068 Tokens (Lucid, TypeScript)
DESCRIPTION: This snippet demonstrates minting CIP-0068 compliant tokens using Lucid. It constructs the CIP-0068 datum structure, defines the minting policy and spending validator (both using the same script), calculates reference and user token units, and builds a transaction to mint both tokens and pay the reference token to the validator address with the inline datum.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_2

LANGUAGE: TypeScript
CODE:
```
const tokenName = "Your Token Name";
const tokenImage = "ipfs://QmV0CID...";

const metadata = Data.fromJson({
  name: tokenName,
  image: tokenImage,
  otherFields,
});
const version = BigInt(1);
const extra: Data[] = []; // Custom user defined plutus data
const cip68 = new Constr(0, [metadata, version, extra]);

const datum = Data.to(cip68);
const redeemer = Data.void(); // Your CIP-0068 Script Redeemer

const spendingValidator: SpendingValidator = { type: "PlutusV3", script: YourCip0068Script };
const validatorAddress = validatorToAddress(network, spendingValidator);

const mintingPolicy: MintingPolicy = { type: "PlutusV3", script: YourCip0068Script };
const policyID = mintingPolicyToId(mintingPolicy);

const assetName = fromText(tokenName);

const refUnit = toUnit(policyID, assetName, 100); // the reference token
const usrUnit = toUnit(policyID, assetName, label); // label: 222 | 333 | 444

const tx = await lucid
  .newTx()
  .mintAssets(
    {
      [refUnit]: 1n,
      [usrUnit]: BigInt(qty),
    },
    redeemer
  )
  .attach.MintingPolicy(mintingPolicy)
  .pay.ToContract(
    validatorAddress,
    {
      kind: "inline",
      value: datum,
    },
    {
      [refUnit]: 1n,
    }
  )
  .complete();
```

----------------------------------------

TITLE: Wrapping CML Library - TypeScript
DESCRIPTION: Example demonstrating how a package (`cml`) can wrap functionality from an external library (`cml-library`) and expose it through its own interface. Shows a simple `add` function re-exporting the underlying library's function.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
import * as CML from "cml-library";

export const add = (a: number, b: number): number => {
  return CML.add(a, b);
};
```

----------------------------------------

TITLE: Query Wallet Address - Lucid Evolution - TypeScript
DESCRIPTION: Retrieves the Bech32 encoded address of the currently selected wallet. This method requires a wallet to be selected using one of the `selectWallet` methods.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_6

LANGUAGE: typescript
CODE:
```
const address = await lucid.wallet().address(); // Bech32 encodedaddress
```

----------------------------------------

TITLE: Serialize to Canonical CBOR Hex (Effect) - Relay - TypeScript
DESCRIPTION: Serializes the Relay instance to a canonical CBOR hex string, wrapped in an Effect for safe error handling. Canonical CBOR ensures a consistent hex representation.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Relay.ts.md#_snippet_21

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.Relay,
) => Effect.Effect<string, RelayError>;
```

----------------------------------------

TITLE: Ada Transfer - Lucid Evolution - TypeScript
DESCRIPTION: Demonstrates a basic transaction to send ADA to a single public key or script address using the `pay.ToAddress` method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { lovelace: 5000000n })
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Create TransactionOutput - CML - TypeScript
DESCRIPTION: Creates a new TransactionOutput instance. Requires address, amount, datum option, and script reference. Returns an Effect that may fail with TransactionOutputError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  address: CML.Address,
  amount: CML.Value,
  datumOption: CML.DatumOption,
  scriptReference: CML.Script,
) => Effect.Effect<CML.TransactionOutput, TransactionOutputError>;
```

----------------------------------------

TITLE: Constructing StakeDeregistration from CBOR Hex (Safe)
DESCRIPTION: Deserializes a StakeDeregistration instance from a hexadecimal string representing CBOR bytes. This function returns an Effect that can fail with a StakeDeregistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeDeregistration.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.StakeDeregistration, StakeDeregistrationError>;
```

----------------------------------------

TITLE: Creating CML AuxiliaryData from JSON (Effect)
DESCRIPTION: Static method to deserialize AuxiliaryData from a JSON string, wrapped in an Effect. This allows safe parsing of JSON representations of AuxiliaryData.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.AuxiliaryData, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Instantiating Lucid with Koios Provider and Bearer Token (TypeScript)
DESCRIPTION: Initializes Lucid Evolution with the Koios provider, including an optional bearer token for authentication. Requires the Koios API URL and the token. Configures Lucid for the specified network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_5

LANGUAGE: TypeScript
CODE:
```
const lucid = await Lucid(
  new Koios("<koios-api-url>", "<koios-bearer-token>"),
  "Preprod"
);
```

----------------------------------------

TITLE: Subtracting CML MultiAssets (Checked, Effect)
DESCRIPTION: This method performs a checked subtraction of one CML.MultiAsset from another. It returns an Effect that resolves to the resulting CML.MultiAsset or a MultiAssetError if the operation fails (e.g., resulting in negative quantities).
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const checkedSub: (
  instance: CML.MultiAsset,
  rhs: CML.MultiAsset,
) => Effect.Effect<CML.MultiAsset, MultiAssetError>;
```

----------------------------------------

TITLE: Quick Start: Initialize Lucid and Submit Transaction
DESCRIPTION: Demonstrates how to initialize Lucid with a provider (Koios), generate a seed phrase, select a wallet, build a transaction to pay multiple addresses, sign it with the wallet, and submit it to the network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/README.md#_snippet_1

LANGUAGE: typescript
CODE:
```
import { Lucid, Koios, generateSeedPhrase } from "@lucid-evolution/lucid";

// Initialize Lucid with a provider
const lucid = await Lucid(
  new Koios("https://preprod.koios.rest/api/v1"),
  "Preprod",
);

const seedPhrase = generateSeedPhrase(); // BIP-39
lucid.selectWallet.fromSeed(seedPhrase); // Select a wallet for signing

// Build, sign and submit transaction
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_testa...", { lovelace: 5000000n }) // Pay 5 ADA to addr_testa...
  .pay.ToAddress("addr_testb...", { lovelace: 5000000n }) // Pay 5 ADA to addr_testb...
  .complete(); // Balance the transaction and initiate UTxO selection

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();

console.log("Transaction Submitted:", txHash);
```

----------------------------------------

TITLE: Constructing SingleInputBuilder from UTXO with Effect
DESCRIPTION: Static method to create a new SingleInputBuilder instance directly from a TransactionUnspentOutput (UTXO), wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SingleInputBuilder.ts.md#_snippet_1

LANGUAGE: ts
CODE:
```
export declare const fromTransactionUnspentOutput: (
  utxo: CML.TransactionUnspentOutput,
) => Effect.Effect<CML.SingleInputBuilder, SingleInputBuilderError>;
```

----------------------------------------

TITLE: Serialize to CBOR Bytes (Effect) CIP36DelegationDistribution TypeScript
DESCRIPTION: Serializes a CIP36 delegation distribution instance to its CBOR byte representation, wrapped in an Effect. Returns a Uint8Array on success or a CIP36DelegationDistributionError on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP36DelegationDistribution.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.CIP36DelegationDistribution,
) => Effect.Effect<Uint8Array, CIP36DelegationDistributionError>;
```

----------------------------------------

TITLE: Constructing Ed25519Signature from Raw Bytes (Safe)
DESCRIPTION: Static method to create an Ed25519Signature instance from a Uint8Array containing the raw bytes. Returns an Effect that resolves to the signature or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519Signature.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromRawBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.Ed25519Signature, Ed25519SignatureError>;
```

----------------------------------------

TITLE: Building a Transaction with Lucid
DESCRIPTION: Demonstrates how to build a simple transaction using the Lucid library to send 5 ADA to two different test addresses. It uses the `newTx` and `pay.ToAddress` methods to specify outputs.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/first-transaction.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_testa...", { lovelace: 5000000n })
  .pay.ToAddress("addr_testb...", { lovelace: 5000000n })
  .complete();
```

----------------------------------------

TITLE: Converting TransactionUnspentOutput to CBOR Hex (Effect)
DESCRIPTION: Method to serialize a TransactionUnspentOutput instance into its CBOR hexadecimal string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.TransactionUnspentOutput,
) => Effect.Effect<string, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Instantiate Lucid Evolution and Submit Payment Transaction - TypeScript
DESCRIPTION: This snippet demonstrates how to instantiate Lucid Evolution using the Blockfrost provider, select a wallet from a private key, build a simple payment transaction sending lovelace to two addresses, sign it with the selected wallet, submit it to the network, and log the transaction hash.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/index.mdx#_snippet_0

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

const lucid = await Lucid(
  new Blockfrost("https://cardano-preprod.blockfrost.io/api/v0", "<blockfrost-api-key>"),
  "Preprod"
);

lucid.selectWallet.fromPrivateKey(privateKey);

const paymentTx = await lucid
  .newTx()
  .pay.ToAddress("addr_testa...", { lovelace: 5000000n })
  .pay.ToAddress("addr_testb...", { lovelace: 5000000n })
  .complete();

const signedPaymentTx = await paymentTx.sign.withWallet().complete();
const paymentTxHash = await signedPaymentTx.submit();
console.log("Tx Hash:", paymentTxHash);
```

----------------------------------------

TITLE: Cardano Native Tokens - Lucid Evolution - TypeScript
DESCRIPTION: Illustrates sending Cardano native tokens to an address. The library automatically handles the minimum ADA requirement for the output.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const policyId = "00...";
const assetName = "MyToken";

const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { [policyId + fromText(assetName)]: 10n })
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Signing Message with PrivateKey (Effect)
DESCRIPTION: Signs a given message (Uint8Array) using the CML PrivateKey instance, returning an Ed25519Signature wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PrivateKey.ts.md#_snippet_12

LANGUAGE: typescript
CODE:
```
export declare const sign: (
  instance: CML.PrivateKey,
  message: Uint8Array,
) => Effect.Effect<CML.Ed25519Signature, PrivateKeyError>;
```

----------------------------------------

TITLE: Instantiating Lucid with Koios Provider (TypeScript)
DESCRIPTION: Initializes Lucid Evolution using the Koios provider. Requires the Koios API URL for the desired network. Configures Lucid for the specified network (e.g., "Preprod").
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_4

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Koios } from "@lucid-evolution/lucid";

const lucid = await Lucid(
  new Koios("https://preprod.koios.rest/api/v1"),
  "Preprod"
);
```

----------------------------------------

TITLE: Constructing CML Metadata with Effect (TypeScript)
DESCRIPTION: Creates a new instance of CML.Metadata wrapped in an Effect, allowing for error handling via MetadataError. This is the safe, idiomatic way to create a Metadata object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Metadata.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<CML.Metadata, MetadataError>;
```

----------------------------------------

TITLE: Submitting a Transaction with Lucid
DESCRIPTION: Illustrates how to submit a signed transaction to the Cardano network using the Lucid library. It uses the `submit` method to broadcast the transaction and returns the transaction hash.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/first-transaction.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Generate Private Key - Lucid Evolution - TypeScript
DESCRIPTION: Generates a new Bech32 encoded private key using the `generatePrivateKey` function from the Lucid Evolution library. This key can be used to derive wallet addresses and sign transactions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
import { generatePrivateKey } from "@lucid-evolution/lucid";

const privateKey = generatePrivateKey(); // Bech32 encoded private key
console.log(privateKey);
```

----------------------------------------

TITLE: Chaining Transactions with Lucid Evolution - JavaScript
DESCRIPTION: Demonstrates how to initiate and complete a transaction chain using the `chain()` method. The method returns a tuple containing updated wallet inputs, derived outputs, and the new transaction object. The transaction is then signed and submitted.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/core-types/CHANGELOG.md#_snippet_0

LANGUAGE: javascript
CODE:
```
const [newWalletInputs, derivedOutputs, tx] = await user
  .newTx()
  .pay.ToAddressWithData(
    contractAddress,
    {
      kind: "inline",
      value: datum,
    },
    { lovelace: 10_000_000n }
  )
  .chain();

const signed = await tx.sign.withWallet().complete();
const txHash = await signed.submit();
```

----------------------------------------

TITLE: Install Lucid Evolution with yarn (Node.js)
DESCRIPTION: Use this command to install the main Lucid Evolution package, which includes all other packages, using the yarn package manager within a Node.js environment.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/install.mdx#_snippet_2

LANGUAGE: bash
CODE:
```
yarn add @lucid-evolution/lucid
```

----------------------------------------

TITLE: Constructing CML TransactionBody with _new (TypeScript)
DESCRIPTION: This static method is a constructor used to create a new instance of a CML `TransactionBody`. It requires lists of transaction inputs and outputs, and the transaction fee as arguments. The function returns an `Effect` that will yield the constructed `TransactionBody` upon successful execution, or a `TransactionBodyError` if an issue occurs during construction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  inputs: CML.TransactionInputList,
  outputs: CML.TransactionOutputList,
  fee: bigint,
) => Effect.Effect<CML.TransactionBody, TransactionBodyError>;
```

----------------------------------------

TITLE: Defining Domain-Specific Errors (TypeScript)
DESCRIPTION: Defines several distinct error types (`InsufficientFundsError`, `InvalidAddressError`, `TransactionExpiredError`) using `Data.TaggedError`. Each error type includes structured data relevant to the specific error condition. It also defines a union type `TransactionError` for all possible errors from a function.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_30

LANGUAGE: TypeScript
CODE:
```
import { Data, Effect } from "effect";

// Domain-specific error types with relevant contextual information
export class InsufficientFundsError extends Data.TaggedError(
  "InsufficientFundsError",
)<{
  available: bigint;
  required: bigint;
  walletId: string;
}> {}

export class InvalidAddressError extends Data.TaggedError(
  "InvalidAddressError",
)<{
  address: string;
  reason: "wrong_network" | "invalid_format" | "checksum_mismatch";
}> {}

export class TransactionExpiredError extends Data.TaggedError(
  "TransactionExpiredError",
)<{
  expiresAt: Date;
  currentTime: Date;
}> {}

// Union type for all possible transaction errors
export type TransactionError =
  | InsufficientFundsError
  | InvalidAddressError
  | TransactionExpiredError;
```

----------------------------------------

TITLE: Install Lucid Evolution with pnpm (Node.js)
DESCRIPTION: Use this command to install the main Lucid Evolution package, which includes all other packages, using the pnpm package manager within a Node.js environment.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/install.mdx#_snippet_0

LANGUAGE: bash
CODE:
```
pnpm i @lucid-evolution/lucid
```

----------------------------------------

TITLE: Register Stake and Delegate to DRep - Lucid Evolution - TypeScript
DESCRIPTION: This convenience function simplifies the process of registering a stake address and simultaneously delegating its voting power to a specified DRep within a single transaction using Lucid Evolution.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_1

LANGUAGE: TypeScript
CODE:
```
await lucid
  .newTx()
  .registerAndDelegate.ToDrep(rewardAddress, drepCredential)
  .complete();
```

----------------------------------------

TITLE: Minting Assets with Lucid (TypeScript)
DESCRIPTION: This snippet demonstrates how to create a transaction to mint new native assets using the Lucid library. It specifies the assets and quantities to mint, pays one of the minted assets to a specific address, sets a transaction validity period, attaches the required minting policy, completes the transaction, signs it with the wallet, and submits it to the network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_6

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .mintAssets({
    [policyId + fromText("MyToken")]: 1n,
    [policyId + fromText("MyOtherToken")]: 1n,
  })
  .pay.ToAddress(address, { [policyId + fromText("MyToken")]: 1n })
  .validTo(Date.now() + 900000)
  .attach.MintingPolicy(mintingPolicy)
  .complete();

const signed = await tx.sign.withWallet().complete();
const txHash = await signed.submit();
```

----------------------------------------

TITLE: Handling JSON Parsing Errors with Effect and Custom Types in TypeScript
DESCRIPTION: Shows how to define a custom tagged error type (`JSONParseError`) and use `Effect.try` to wrap a potentially throwing operation (`JSON.parse`), remapping the caught error into the custom type with a helpful, context-rich message.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_28

LANGUAGE: typescript
CODE:
```
import { Data, Effect } from "effect";
import { FormatError } from "experimental";

// Implement proper error types
class JSONParseError extends Data.TaggedError("JSONParseError")<{
  cause?: unknown;
  message?: string;
}> {}
const parse = (input: string): Effect.Effect<any, JSONParseError, never> =>
  Effect.try({
    // JSON.parse may throw for bad input
    try: () => JSON.parse(input),
    // remap the error
    catch: (unknown) =>
      new JSONParseError(
        FormatError.make({
          message: `Cannot parse input "${input}". Check if the input is valid JSON. If you don't need validation, consider using tryParse instead.`,
          cause: unknown,
        }),
      ),
  });
```

----------------------------------------

TITLE: Decoding Generic Data with Schema in TypeScript
DESCRIPTION: Decodes an unknown input value into a specific type using a provided schema. Optional parse options can be supplied to influence the decoding process. The function returns an Effect, indicating a potentially fallible operation that yields the decoded source type or a ParseError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_37

LANGUAGE: TypeScript
CODE:
```
export declare const decodeData: <Source, Target extends Data>(
  input: unknown,
  schema: Schema.Schema<Source, Target, never>,
  options?: SchemaAST.ParseOptions | undefined,
) => Effect.Effect<
  Source,
  [YieldWrap<Effect.Effect<Source, ParseError, never>>] extends [never]
    ? never
    : [YieldWrap<Effect.Effect<Source, ParseError, never>>] extends [
          YieldWrap<Effect.Effect<infer _A, infer E, infer _R>>,
        ]
      ? E
      : never,
  [YieldWrap<Effect.Effect<Source, ParseError, never>>] extends [never]
    ? never
    : [YieldWrap<Effect.Effect<Source, ParseError, never>>] extends [
          YieldWrap<Effect.Effect<infer _A, infer _E, infer R>>,
        ]
      ? R
      : never
>;
```

----------------------------------------

TITLE: Using Union Types for Flags (TypeScript)
DESCRIPTION: Presents the preferred alternative to boolean flags, using a union type within an optional property to represent mutually exclusive options, and demonstrates usage with default values.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_13

LANGUAGE: typescript
CODE:
```
type ModeOptions = {
  mode?: "min" | "max" | "average";
};

// Usage with optional parameter
const calculate = (value: Array<number>, options: ModeOptions = {}) => {
  const { mode = "average" } = options;
  return mode;
  // ... implementation
};
```

----------------------------------------

TITLE: Constructing CIP36Delegation with Effect
DESCRIPTION: Static method to create a new CIP36Delegation instance. It takes a voting public key and a weight as input parameters. This operation is wrapped in an Effect, indicating it may fail and requires handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP36Delegation.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  votingPubKey: CML.PublicKey,
  weight: number,
) => Effect.Effect<CML.CIP36Delegation, CIP36DelegationError>;
```

----------------------------------------

TITLE: Instantiating Lucid with Kupmios Provider (TypeScript)
DESCRIPTION: Initializes Lucid Evolution using the Kupmios provider, which combines Ogmios and Kupo. Requires the endpoints for both services. Configures Lucid for the specified network (e.g., "Preview").
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_1

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Kupmios } from "@lucid-evolution/lucid";

const lucid = await Lucid(
  new Kupmios(
    "http://localhost:1442", // Kupo endpoint
    "http://localhost:1337" // Ogmios endpoint
  ),
  "Preview"
);
```

----------------------------------------

TITLE: Calculating Transaction Fee with Lucid (TypeScript)
DESCRIPTION: Demonstrates how to calculate the fee for a transaction by first drafting it using the `lucid.newTx()` builder, completing it to get the fee, and then building the final transaction with the fee subtracted from the amount. This method is useful for precise fee handling, such as sending the maximum amount from a wallet. Requires the Lucid library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/under-the-hood.mdx#_snippet_2

LANGUAGE: TypeScript
CODE:
```
// Draft the transaction to calculate the fee
const draftTx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { lovelace: amount })
  .complete();

const fee = (await draftTx.complete()).toTransaction().body().fee();

// Build the final transaction using calculated fee
const finalTx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { lovelace: amount - fee })
  .complete();
```

----------------------------------------

TITLE: Example: Validating PaymentAddress String (TypeScript)
DESCRIPTION: Provides a TypeScript example demonstrating the usage of the `isPaymentAddress` function. It imports `PaymentAddress` from `@lucid-evolution/experimental` and `assert`, then calls `isPaymentAddress` with a sample bech32 address and asserts that the result is true, showing how to perform a runtime check.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/PaymentAddress.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
import { PaymentAddress } from "@lucid-evolution/experimental";
import assert from "assert";

const isValid = PaymentAddress.isPaymentAddress(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
assert(isValid === true);
```

----------------------------------------

TITLE: toHex
DESCRIPTION: Method toHex of Ed25519KeyHash. Converts an Ed25519KeyHash instance to a hexadecimal string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519KeyHash.ts.md#_snippet_9

LANGUAGE: typescript
CODE:
```
export declare const toHex: (
  instance: CML.Ed25519KeyHash,
) => Effect.Effect<string, Ed25519KeyHashError>;
```

----------------------------------------

TITLE: Creating a Redeemer using Lucid TypeScript
DESCRIPTION: Illustrates how to create a simple Redeemer object using Lucid's `Data.to` and `Constr` functions, often used as an argument when spending a UTxO from a script address. Requires the `lucid-cardano` library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const redeemer = Data.to(new Constr(0, [fromText("Hello, World!")]));
```

----------------------------------------

TITLE: Querying UTxOs using Convenience Method (TypeScript)
DESCRIPTION: Demonstrates querying UTxOs at a specific address using the Evolution library's convenience method `lucid.utxosAt`. This method abstracts the underlying provider call for simplicity.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_7

LANGUAGE: TypeScript
CODE:
```
const utxos = await lucid.utxosAt("addr_test...");
```

----------------------------------------

TITLE: Add Utxo to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a UTXO (Unspent Transaction Output) as an input to the transaction builder. Requires the builder instance and the result of an input builder. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_13

LANGUAGE: typescript
CODE:
```
export declare const addUtxo: (
  instance: CML.TransactionBuilder,
  result: CML.InputBuilderResult,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Extract details from string (auto-detect) using Effect - TypeScript
DESCRIPTION: Illustrates the usage of the `fromString` function, which automatically detects whether the input string is bech32 or hex and parses it accordingly. It returns an `Effect` that is run synchronously. The example shows parsing both a bech32 and a hex string and asserts the resulting address tag. Requires `@lucid-evolution/experimental` and `effect`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/AddressDetails.ts.md#_snippet_2

LANGUAGE: typescript
CODE:
```
import { AddressDetails } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

// From bech32
const bech32Effect = AddressDetails.fromString(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const bech32Details = Effect.runSync(bech32Effect);
assert(bech32Details._tag === "BaseAddress");

// From hex
const hexEffect = AddressDetails.fromString(
  "019493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251",
);
const hexDetails = Effect.runSync(hexEffect);
assert(hexDetails._tag === "BaseAddress");
```

----------------------------------------

TITLE: Decoding CBOR with Schema or Without (TypeScript)
DESCRIPTION: Decodes a CBOR hex string into a TypeScript type. Provides overloaded signatures to either use a schema for typed decoding or decode into a generic Data structure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_5

LANGUAGE: ts
CODE:
```
export declare function decodeCBOROrThrow(input: string): Data;
export declare function decodeCBOROrThrow<Source, Target extends Data>(
  input: string,
  schema: Schema.Schema<Source, Target>,
): Source;
```

LANGUAGE: ts
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";

const Token = TSchema.Struct({
  policyId: TSchema.ByteArray,
  assetName: TSchema.ByteArray,
  amount: TSchema.Integer,
});

const cbor = "d8799f44deadbeef42cafe1903e8ff";

// Decode from CBOR
const token = Data.decodeCBOROrThrow(cbor, Token);
// { policyId: "deadbeef", assetName: "cafe", amount: 1000n }

// Decode without schema
const data = Data.decodeCBOROrThrow(cbor);
// {
//   _tag: 'Constr',
//   index: 0n,
//   fields: [
//     { _tag: 'ByteArray', bytearray: 'deadbeef' },
//     { _tag: 'ByteArray', bytearray: 'cafe' },
//     { _tag: 'Integer', integer: 1000n }
//   ]
// }
```

----------------------------------------

TITLE: End-to-End Transaction Flow with Lucid
DESCRIPTION: Provides a complete example demonstrating the full transaction lifecycle using Lucid, including initialization with a provider, wallet selection using a seed phrase, building, signing, and submitting a transaction to send ADA to multiple recipients.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/first-transaction.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
import { Lucid, Koios, generateSeedPhrase } from "@lucid-evolution/lucid";

// Initialize Lucid with a provider
const lucid = await Lucid(
  new Koios("https://preprod.koios.rest/api/v1"),
  "Preprod"
);

const seedPhrase = generateSeedPhrase(); // BIP-39
lucid.selectWallet.fromSeed(seedPhrase); // Select a wallet for signing

// Build, sign and submit transaction
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_testa...", { lovelace: 5000000n }) // Pay 5 ADA to addr_testa...
  .pay.ToAddress("addr_testb...", { lovelace: 5000000n }) // Pay 5 ADA to addr_testb...
  .complete(); // Balance the transaction and initiate UTxO selection

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();

console.log("Transaction Submitted:", txHash);
```

----------------------------------------

TITLE: Querying UTxOs using Provider Call (TypeScript)
DESCRIPTION: Shows how to query UTxOs at a specific address directly via the underlying provider using `lucid.provider.getUtxos`. This provides direct access to the provider's functionality.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_8

LANGUAGE: TypeScript
CODE:
```
const utxos = await lucid.provider.getUtxos("addr_test...");
```

----------------------------------------

TITLE: Defining a Schema.TaggedClass (TypeScript)
DESCRIPTION: Provides a complete example of defining a class (`KeyHash`) using `Schema.TaggedClass`. It includes defining constants, creating a schema (`KeyHashHexString`) with specific validation rules (hex string, length constraint, custom error message) using `Schema.pipe` and `annotations`, and finally defining the class itself, linking the property (`hash`) to the schema. This definition creates a runtime validator, a TypeScript type, and a discriminated union.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_19

LANGUAGE: TypeScript
CODE:
```
import { Schema } from "effect";

// Define constants for validation requirements
// Sets the expected byte length for a key hash
export const KEYHASH_BYTES_LENGTH = 28;

// Sets the expected hex string length (2 chars per byte)
export const KEYHASH_HEX_LENGTH = 56;

// Define a schema with validation rules
// This creates a specialized schema that validates:
// 1. That the input is a valid hex string (via HexStringSchema)
// 2. That it has exactly the required length
const KeyHashHexString = HexStringSchema.pipe(
  Schema.length(KEYHASH_HEX_LENGTH),
).annotations({
  // Custom error message for validation failures that shows expected vs actual length
  message: (issue) =>
    `must be ${KEYHASH_HEX_LENGTH} characters, got: ${issue.actual}.`,
});

// Define the class using Schema.TaggedClass
// This creates:
// 1. A runtime validator that checks inputs against the schema
// 2. A TypeScript type definition for compile-time type checking
// 3. A discriminated union with _tag: "KeyHash" for pattern matching
export class KeyHash extends Schema.TaggedClass<KeyHash>()("KeyHash", {
  // Define the structure with schema-validated properties
  hash: KeyHashHexString, // Will be validated as a hex string of correct length
}) {}

// Usage:
// Creating an instance will automatically validate the input
// const keyHash = new KeyHash({ hash: "validHexString..." }); // Valid - creates instance
// const invalid = new KeyHash({ hash: "tooShort" }); // Error - fails validation
```

----------------------------------------

TITLE: Get Next Amount Builder (Effect) - TypeScript
DESCRIPTION: Method to get the next CML.TransactionOutputAmountBuilder from the current builder instance. It returns an Effect that resolves to the amount builder or a TransactionOutputBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputBuilder.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const next: (
  instance: CML.TransactionOutputBuilder,
) => Effect.Effect<
  CML.TransactionOutputAmountBuilder,
  TransactionOutputBuilderError
>;
```

----------------------------------------

TITLE: Instantiating Lucid with Blockfrost Provider (TypeScript)
DESCRIPTION: Initializes Lucid Evolution using the Blockfrost provider. Requires a Blockfrost API URL and an API key. Configures Lucid for the specified network (e.g., "Preprod").
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_0

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Blockfrost } from "@lucid-evolution/lucid";

const lucid = await Lucid(
  new Blockfrost("https://cardano-preprod.blockfrost.io/api/v0", "<blockfrost-api-key>"),
  "Preprod"
);
```

----------------------------------------

TITLE: Select Wallet from Private Key - Lucid Evolution - TypeScript
DESCRIPTION: Selects a wallet for interaction using a previously generated or provided private key. This method allows the `lucid` instance to perform operations requiring the private key, such as signing transactions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
lucid.selectWallet.fromPrivateKey(privateKey);
```

----------------------------------------

TITLE: Converting Cardano Address to Bech32 (TypeScript)
DESCRIPTION: Converts a typed Address structure into its Bech32 encoded string representation. Takes an Address object as input. Returns the Bech32 string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Address.ts.md#_snippet_3

LANGUAGE: ts
CODE:
```
import { Address, Bytes } from "@lucid-evolution/experimental";
import { Effect, pipe } from "effect";
import assert from "assert";

// First create an address from bytes
const bytesEffect = pipe(
  Address.fromBytes(
    Bytes.fromHexOrThrow(
      "019493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251",
    ),
  ),
  Effect.map(Address.toBech32),
);

const bech32 = Effect.runSync(bytesEffect);
assert(typeof bech32 === "string");
assert(bech32.startsWith("addr1"));
```

----------------------------------------

TITLE: Overriding Wallet UTXOs for Transaction Chaining in Lucid Evolution
DESCRIPTION: Explains the necessity of overriding the wallet's UTXOs when using transaction chaining because the new UTXOs are not yet on the blockchain. The `overrideUTxOs()` function is used to update the wallet's internal state with the new set of UTXOs obtained from the previous chained transaction step, ensuring subsequent chaining operations are based on the correct inputs.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/provider/CHANGELOG.md#_snippet_6

LANGUAGE: JavaScript
CODE:
```
user.overrideUTxOs(newWalletInputs);
```

----------------------------------------

TITLE: Using Struct Schema for Encoding/Decoding (TypeScript)
DESCRIPTION: Provides a comprehensive example of defining a `Token` struct schema using `TSchema.Struct`. It shows how to encode a JavaScript object into Plutus Data and CBOR, and then decode them back, including assertions to verify the results. Requires `@lucid-evolution/experimental` and `assert`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const Token = TSchema.Struct({
  policyId: TSchema.ByteArray,
  assetName: TSchema.ByteArray,
  amount: TSchema.Integer,
});

type TokenType = typeof Token.Type; // { policyId: string; assetName: string; amount: bigint }

const input = {
  policyId: "deadbeef",
  assetName: "cafe",
  amount: 1000n,
};

const encoded = Data.encodeDataOrThrow(input, Token);
assert(encoded.index === 0n);
assert(encoded.fields.length === 3);
assert(Data.isEqual(encoded.fields[0], Data.mkByte("deadbeef")));
assert(Data.isEqual(encoded.fields[1], Data.mkByte("cafe")));
assert(Data.isEqual(encoded.fields[2], Data.mkInt(1000n)));

const decoded = Data.decodeDataOrThrow(encoded, Token);
assert(decoded.policyId === "deadbeef");
assert(decoded.assetName === "cafe");
assert(decoded.amount === 1000n);

// CBOR encoding and decoding
const cborHex = Data.encodeCBOROrThrow(input, Token);
assert(cborHex === "d8799f44deadbeef42cafe1903e8ff");

const decodedFromCBOR = Data.decodeCBOROrThrow(cborHex, Token);
assert(decodedFromCBOR.policyId === "deadbeef");
assert(decodedFromCBOR.assetName === "cafe");
assert(decodedFromCBOR.amount === 1000n);
```

----------------------------------------

TITLE: Parsing Cardano Address from Bech32 (TypeScript)
DESCRIPTION: Parses a Bech32 encoded Cardano address string into a typed Address structure according to the CIP-0019 specification. Returns an Effect that resolves to the Address or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Address.ts.md#_snippet_0

LANGUAGE: ts
CODE:
```
import { Address } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = Address.fromBech32(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const address = Effect.runSync(effect);
assert(address._tag === "BaseAddress");
assert(address.networkId === 1);

const stakeEffect = Address.fromBech32(
  "stake1uyehkck0lajq8gr28t9uxnuvgcqrc6070x3k9r8048z8y5gh6ffgw",
);
const stakeAddress = Effect.runSync(stakeEffect);
assert(stakeAddress._tag === "RewardAccount");
```

----------------------------------------

TITLE: Instantiating Lucid with Kupmios Provider and API Keys (TypeScript)
DESCRIPTION: Initializes Lucid Evolution with the Kupmios provider, including optional API keys for Kupo and Ogmios headers. Useful for accessing private or authenticated endpoints. Configures Lucid for the specified network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_2

LANGUAGE: TypeScript
CODE:
```
const lucid = await Lucid(
  new Kupmios("http://localhost:1442", "http://localhost:1337", {
    kupoHeader: { "priv-api-key": "<kupo-api-key>" }, // for example: "dmtr-api-key": "<kupo-api-key>"
    ogmiosHeader: { "priv-api-key": "<ogmios-api-key>" },
  }),
  "Preview"
);
```

----------------------------------------

TITLE: Chain Transaction with Multiple Outputs
DESCRIPTION: Demonstrates creating a transaction with multiple outputs using a loop, chaining it, and then using one of the derived outputs in a subsequent chained transaction. Requires updating wallet state with `overrideUTxOs()` between chained transactions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/transaction-chaining.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
// Create transaction with multiple outputs
const txBuilder = lucid.newTx();

// Add several outputs
for (let i = 0; i < 5; i++) {
  txBuilder.pay.ToAddressWithData(
    receiverAddress,
    { kind: 'inline', value: Data.to(BigInt(i)) },
    { lovelace: 2_000_000n }
  );
}

// Chain, sign and submit
const [newWalletUTxOs, outputs, txSignBuilder] = await txBuilder.chain();
const signedTx = await txSignBuilder.sign.withWallet().complete();
await signedTx.submit();

// Update wallet state
lucid.overrideUTxOs(newWalletUTxOs);

// Process an output in a subsequent transaction
const specificOutput = outputs[0]; // Use a specific output from previous tx

const [newWalletUTxOs2, derivedOutputs2, txSignBuilder2] = await lucid
  .newTx()
  .collectFrom([specificOutput])
  .chain();
  
const signedTx2 = await txSignBuilder2.sign.withWallet().complete();
await signedTx2.submit();

// Update wallet state again
lucid.overrideUTxOs(newWalletUTxOs2);
```

----------------------------------------

TITLE: Convert LegacyRedeemer to CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Converts a LegacyRedeemer instance into its CBOR byte array representation. The operation is wrapped in an Effect, allowing for structured error handling with LegacyRedeemerError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/LegacyRedeemer.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.LegacyRedeemer,
) => Effect.Effect<Uint8Array, LegacyRedeemerError>;
```

----------------------------------------

TITLE: Creating AnchorDocHash from Hex (Safe)
DESCRIPTION: Static method to create an AnchorDocHash instance from a hexadecimal string. Returns an Effect that can succeed with an AnchorDocHash or fail with an AnchorDocHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AnchorDocHash.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.AnchorDocHash, AnchorDocHashError>;
```

----------------------------------------

TITLE: Constructing CostModels from CBOR Hex TypeScript
DESCRIPTION: Static method to construct a CostModels instance from a hexadecimal string representing CBOR bytes. Returns an Effect that may contain a CostModels instance or a CostModelsError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CostModels.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.CostModels, CostModelsError>;
```

----------------------------------------

TITLE: Delegate Voting Power to DRep - Lucid Evolution - TypeScript
DESCRIPTION: This snippet demonstrates how to convert a DRep ID string into a credential object using `drepIDToCredential` from Lucid Evolution. It then shows how to use this credential within a Lucid transaction builder to delegate the reward address's voting power to the specified DRep.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_0

LANGUAGE: TypeScript
CODE:
```
import { drepIDToCredential } from "@lucid-evolution/lucid";

// Convert DRep ID to Credential
const drepId = "drep1...";
const drepCredential = drepIDToCredential(drepId);

// Use in transaction
await lucid
  .newTx()
  .delegate.VoteToDRep(rewardAddress, drepCredential)
  .complete();
```

----------------------------------------

TITLE: Serializing AuxiliaryData to Canonical CBOR Bytes - TypeScript
DESCRIPTION: This method serializes an AuxiliaryData instance into its canonical CBOR byte representation. The operation is wrapped in an Effect, indicating it might fail and return an AuxiliaryDataError. It takes the AuxiliaryData instance as input and returns a Uint8Array containing the canonical CBOR bytes.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_29

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.AuxiliaryData,
) => Effect.Effect<Uint8Array, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Constructing Anchor with URL and Hash (Safe)
DESCRIPTION: Static method to create a new Anchor instance from a CML.Url and CML.AnchorDocHash, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Anchor.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  anchorUrl: CML.Url,
  anchorDocHash: CML.AnchorDocHash,
) => Effect.Effect<CML.Anchor, AnchorError>;
```

----------------------------------------

TITLE: Serialize PlutusV2Script to Canonical CBOR Hex (Safe)
DESCRIPTION: Serializes a PlutusV2Script instance into its canonical CBOR hexadecimal string representation. The operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2Script.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.PlutusV2Script,
) => Effect.Effect<string, PlutusV2ScriptError>;
```

----------------------------------------

TITLE: Calculate Fee for Input with TransactionBuilder (TypeScript)
DESCRIPTION: Calculates the fee associated with a specific input added to the transaction builder. Requires the builder instance and the input builder result. Returns an Effect containing the fee as a bigint or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_18

LANGUAGE: typescript
CODE:
```
export declare const feeForInput: (
  instance: CML.TransactionBuilder,
  result: CML.InputBuilderResult,
) => Effect.Effect<bigint, TransactionBuilderError>;
```

----------------------------------------

TITLE: Safely Encoding to Plutus Data with Schema (TypeScript)
DESCRIPTION: Provides a safe way to encode a TypeScript value to a Plutus Data Constructor using a schema. Returns an Either type for explicit error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_9

LANGUAGE: ts
CODE:
```
export declare const encodeDataEither: <Source, Target extends Data>(
  input: unknown,
  schema: Schema.Schema<Source, Target>,
  options?: SchemaAST.ParseOptions,
) => Either.Either<Target, ParseError>;
```

----------------------------------------

TITLE: Constructing CML Transaction (Safe) - TypeScript
DESCRIPTION: Creates a new CML Transaction instance using the provided body, witness set, validity flag, and auxiliary data. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  body: CML.TransactionBody,
  witnessSet: CML.TransactionWitnessSet,
  isValid: boolean,
  auxiliaryData: CML.AuxiliaryData,
) => Effect.Effect<CML.Transaction, TransactionError>;
```

----------------------------------------

TITLE: Applying Multiple Parameters to Plutus Script (TypeScript/Rust)
DESCRIPTION: Shows how to apply multiple parameters (a payment key hash and a boolean-like value) to a PlutusV3 spending validator script. Includes the corresponding Rust validator signature expecting a VerificationKeyHash and a Bool.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/applying-parameters.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
const pkh = paymentCredentialOf(address).hash;
const yes = new Constr(1, []);

const spendingValidator = {
  type: "PlutusV3",
  script: applyParamsToScript(
    "5907945907910101...", // CBOR hex
    [pkh, yes] // Parameters
  ),
};
```

LANGUAGE: rust
CODE:
```
validator spending_validator(pkh: VerificationKeyHash, yes_no: Bool) { .. }
```

----------------------------------------

TITLE: Serializing ExUnits to Canonical CBOR Hex with Effect (Safe)
DESCRIPTION: Method `toCanonicalCborHex` of ExUnits. Serializes the ExUnits instance to canonical CBOR as a hexadecimal string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ExUnits,
) => Effect.Effect<string, ExUnitsError>;
```

----------------------------------------

TITLE: Building and Submitting Transactions with Lucid Emulator in TypeScript
DESCRIPTION: Shows the process of creating a simple payment transaction using Lucid, signing it with the selected emulator wallet, submitting it to the emulator, and simulating block confirmations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
// Create a simple payment transaction
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { lovelace: 1000000n })
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();

// Simulate the passage of time and block confirmations
await emulator.awaitBlock(10);
```

----------------------------------------

TITLE: Get Bytes from Bech32 Address - TypeScript Example
DESCRIPTION: Demonstrates how to use the `toBytes` function to convert a Bech32 address string to bytes. It imports necessary modules, calls `toBytes`, runs the effect synchronously, and asserts the type and length of the resulting `Uint8Array`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Bech32.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
import { Bech32 } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = Bech32.toBytes(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const bytes = Effect.runSync(effect);
assert(bytes instanceof Uint8Array);
assert(bytes.length > 0);
```

----------------------------------------

TITLE: Example Module with Effect and Unsafe Functions - TypeScript
DESCRIPTION: Defines an example TypeScript module (`Calculator.ts`) demonstrating the use of Effect for handling potential errors (like division by zero) and defining 'unsafe' synchronous versions of functions using the `*OrThrow` suffix.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_6

LANGUAGE: ts
CODE:
```
import { Effect, Data } from "effect";

export class CalculatorError extends Data.TaggedError("CalculatorError")<{
  message?: string;
}> {}

// Sum is a safe function therefore effect is not needed
export const sum = (self: number, that: number): number => self + that;

// Divide two numbers using Effect, with type safe error for division by zero
export const divide = (
  self: number,
  that: number,
): Effect.Effect<number, CalculatorError> =>
  that === 0
    ? Effect.fail(
        new CalculatorError({ message: `Cannot divide ${self} by zero` }),
      )
    : Effect.succeed(self / that);

export const divideOrThrow = (self: number, that: number): number =>
  Effect.runSync(divide(self, that));
```

----------------------------------------

TITLE: Importing and Using Module Functions - TypeScript
DESCRIPTION: Illustrates different ways to import and use functions from the example `Calculator` module, showing direct imports for Effect-based and unsafe functions, and importing the module object itself.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_7

LANGUAGE: ts
CODE:
```
// For Effect-based functions
import { divide } from "my-package/Calculator";
divide(1, 0);
// For unsafe functions
import { divideOrThrow } from "my-package/Calculator";
divideOrThrow(1, 0);
// For module import
import { Calculator } from "my-package";
Calculator.divide(1, 0);
Calculator.divideOrThrow(1, 0);
```

----------------------------------------

TITLE: Adding Vote Redeemer to Builder TypeScript
DESCRIPTION: Adds a vote redeemer result to the RedeemerSetBuilder instance using an Effect wrapper. Requires the builder instance and a VoteBuilderResult. Returns an Effect that resolves to void or a RedeemerSetBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerSetBuilder.ts.md#_snippet_8

LANGUAGE: typescript
CODE:
```
export declare const addVote: (
  instance: CML.RedeemerSetBuilder,
  result: CML.VoteBuilderResult,
) => Effect.Effect<void, RedeemerSetBuilderError>;
```

----------------------------------------

TITLE: Converting AnchorDocHash to Bech32 (Safe)
DESCRIPTION: Method to convert an AnchorDocHash instance to its Bech32 encoded string representation with a specified prefix. Returns an Effect that succeeds with the string or fails with an AnchorDocHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AnchorDocHash.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const toBech32: (
  instance: CML.AnchorDocHash,
  prefix: string,
) => Effect.Effect<string, AnchorDocHashError>;
```

----------------------------------------

TITLE: Querying Emulator Blockchain State with Lucid in TypeScript
DESCRIPTION: Provides examples of various methods available on the emulator instance to query the mock blockchain state, including retrieving UTxOs by address, token, reference, and fetching protocol parameters or datum.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
// Get UTxOs at an address
const utxos = await emulator.getUtxos(address);

// Get UTxOs containing a specific token
const nftUtxos = await emulator.getUtxosWithUnit(address, assetId);

// Get UTxOs by reference
const specificUtxos = await emulator.getUtxosByOutRef([
  { txHash: "abc...", outputIndex: 0 },
]);

// Find the single UTxO holding a specific token (e.g., NFT)
const nftUtxo = await emulator.getUtxoByUnit(assetId);

// Get protocol parameters
const params = await emulator.getProtocolParameters();

// Get datum by hash
const datum = await emulator.getDatum(datumHash);
```

----------------------------------------

TITLE: Register and Delegate - Lucid TypeScript
DESCRIPTION: Combines the registration of a stake key and delegation to a stake pool into a single transaction. Useful for new stakers. Creates and completes the transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .registerAndDelegate.ToPool(rewardAddress, "poolabc...")
  .complete();
```

----------------------------------------

TITLE: Chaining Transactions with Lucid Evolution
DESCRIPTION: Demonstrates how to initiate and chain a transaction using the `chain()` method in Lucid Evolution. It shows paying to an address with inline data, chaining the transaction, signing it with the wallet, and submitting it. The `chain()` method returns the new wallet inputs, derived outputs, and the transaction object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/lucid/CHANGELOG.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
const [newWalletInputs, derivedOutputs, tx] = await user
  .newTx()
  .pay.ToAddressWithData(
    contractAddress,
    {
      kind: "inline",
      value: datum,
    },
    { lovelace: 10_000_000n }
  )
  .chain();

const signed = await tx.sign.withWallet().complete();
const txHash = await signed.submit();
```

----------------------------------------

TITLE: Updating Wallet UTXOs after Chaining - JavaScript
DESCRIPTION: Shows how to update the wallet's internal state with the new UTXOs obtained from the transaction chaining process. This is crucial for constructing subsequent chained transactions correctly, as the new UTXOs are not yet on the blockchain.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/core-types/CHANGELOG.md#_snippet_1

LANGUAGE: javascript
CODE:
```
user.overrideUTxOs(newWalletInputs);
```

----------------------------------------

TITLE: Serialize to Canonical CBOR Hex - ConwayFormatAuxData (TypeScript)
DESCRIPTION: Serializes the ConwayFormatAuxData instance into a canonical CBOR hexadecimal string. This operation is wrapped in an Effect, which may fail with a ConwayFormatAuxDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatAuxData.ts.md#_snippet_21

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ConwayFormatAuxData,
) => Effect.Effect<string, ConwayFormatAuxDataError>;
```

----------------------------------------

TITLE: Converting KESSignature to Canonical CBOR Hex String (Effect)
DESCRIPTION: Method to serialize the KESSignature instance into a canonical CBOR hexadecimal string, wrapped in an Effect for error handling. Provides a deterministic string representation.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/KESSignature.ts.md#_snippet_10

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.KESSignature,
) => Effect.Effect<string, KESSignatureError>;
```

----------------------------------------

TITLE: Constructing KeyHash with Effect (TypeScript)
DESCRIPTION: This snippet demonstrates an Effect-based factory function (`make`) for constructing a KeyHash from a hex string. It returns an `Effect.Effect` for explicit error handling, validates the input length and format, and uses descriptive error types.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_20

LANGUAGE: TypeScript
CODE:
```
// Effect-based constructor
/**
 * Construct a KeyHash from a hex string.
 *
 * @example
 * import { KeyHash } from "@lucid-evolution/experimental";
 * import { Effect } from "effect";
 * import assert from "assert";
 *
 * const hash = "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f";
 * const keyHashEffect = KeyHash.make(hash);
 * const keyHash = Effect.runSync(keyHashEffect);
 * assert(keyHash._tag === "KeyHash");
 * assert(keyHash.hash === hash);
 *
 * @since 2.0.0
 * @category constructors
 */
export const make: SerdeImpl.Make<KeyHash, KeyHashError> = Effect.fnUntraced(
  function* (hash) {
    if (hash.length !== KEYHASH_HEX_LENGTH) {
      return yield* new KeyHashError({
        message: `KeyHash must be ${KEYHASH_HEX_LENGTH} characters long.`
      });
    }
    if (!Bytes.isHex(hash)) {
      return yield* new KeyHashError({
        message: `KeyHash must be a valid hex string.`
      });
    }
    return new KeyHash({ hash }, { disableValidation: true });
  }
);
```

----------------------------------------

TITLE: Serialize Redeemers to CBOR Bytes - TypeScript
DESCRIPTION: Serializes the CML.Redeemers instance into its CBOR byte representation, wrapped in an Effect. Returns a Uint8Array.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Redeemers,
) => Effect.Effect<Uint8Array, RedeemersError>;
```

----------------------------------------

TITLE: Using NullOr Schema Example (TypeScript)
DESCRIPTION: Shows how to use the `NullOr` schema with an `Integer` schema to represent an optional deadline. It demonstrates encoding and decoding both a number (`1000n`) and `null` using `Data.encodeDataOrThrow`, `Data.decodeDataOrThrow`, `Data.encodeCBOROrThrow`, and `Data.decodeCBOROrThrow`, verifying the resulting Plutus Data structure and decoded values.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_9

LANGUAGE: typescript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const MaybeDeadline = TSchema.NullOr(TSchema.Integer);
type MaybeDeadlineType = typeof MaybeDeadline.Type; // bigint | null

const just = Data.encodeDataOrThrow(1000n, MaybeDeadline);
assert(just.index === 0n);
assert(just.fields.length === 1);
assert(Data.isEqual(just.fields[0], Data.mkInt(1000n)));

const nothing = Data.encodeDataOrThrow(null, MaybeDeadline);
assert(nothing.index === 1n);
assert(nothing.fields.length === 0);

const justDecoded = Data.decodeDataOrThrow(just, MaybeDeadline);
assert(justDecoded === 1000n);

const nothingDecoded = Data.decodeDataOrThrow(nothing, MaybeDeadline);
assert(nothingDecoded === null);

// CBOR encoding and decoding
const justCbor = Data.encodeCBOROrThrow(1000n, MaybeDeadline);
assert(justCbor === "d8799f1903e8ff");

const nothingCbor = Data.encodeCBOROrThrow(null, MaybeDeadline);
assert(nothingCbor === "d87a80");

const justFromCBOR = Data.decodeCBOROrThrow(justCbor, MaybeDeadline);
assert(justFromCBOR === 1000n);

const nothingFromCBOR = Data.decodeCBOROrThrow(nothingCbor, MaybeDeadline);
assert(nothingFromCBOR === null);
```

----------------------------------------

TITLE: Query Wallet UTXOs - Lucid Evolution - TypeScript
DESCRIPTION: Fetches the Unspent Transaction Outputs (UTXOs) associated with the currently selected wallet. This method is essential for building transactions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_7

LANGUAGE: typescript
CODE:
```
const utxos = await lucid.wallet().getUtxos();
```

----------------------------------------

TITLE: Serializing to CBOR Hex (Safe)
DESCRIPTION: Serializes a ScriptInvalidHereafter instance to its CBOR hexadecimal string representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptInvalidHereafter.ts.md#_snippet_14

LANGUAGE: ts
CODE:
```
export declare const toCborHex: (
  instance: CML.ScriptInvalidHereafter,
) => Effect.Effect<string, ScriptInvalidHereafterError>;
```

----------------------------------------

TITLE: Serializing TransactionInput to CBOR Bytes with Effect (Safe)
DESCRIPTION: Serializes the TransactionInput instance into its CBOR byte representation, wrapped in an Effect for error handling. This is the standard way to serialize to bytes.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInput.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.TransactionInput,
) => Effect.Effect<Uint8Array, TransactionInputError>;
```

----------------------------------------

TITLE: Conceptual Redeemer Structure Example
DESCRIPTION: Illustrates the structure of transaction inputs, outputs, and the indices used in a redeemer to establish a one-to-one correlation between specific script inputs and their corresponding outputs within a Cardano transaction. This structure is used to prevent double satisfaction attacks.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/redeemer-indexing.mdx#_snippet_0

LANGUAGE: Conceptual
CODE:
```
Inputs     : [scriptInputA, scriptInputB, randomInput1, scriptInputC, randomInput2, randomInput3]  // random inputs are not the concerned script inputs
Outputs    : [outputA, outputB, outputC, randomOutput1, randomOutput2, randomOutput3]
InputIdxs  : [0, 1, 3]
OutputIdxs : [0, 1, 2]
where type Redeemer = List<(inputIdx, outputIdx)>
```

----------------------------------------

TITLE: Serializing Vkeywitness to JSON with Effect
DESCRIPTION: Serializes a Vkeywitness instance into its JSON string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Vkeywitness.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.Vkeywitness,
) => Effect.Effect<string, VkeywitnessError>;
```

----------------------------------------

TITLE: Converting Transaction to JSON String (Effect)
DESCRIPTION: Method to convert a CML.Transaction instance into a JSON string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_18

LANGUAGE: ts
CODE:
```
export declare const toJson: (
  instance: CML.Transaction,
) => Effect.Effect<string, TransactionError>;
```

----------------------------------------

TITLE: Initializing Lucid Emulator in TypeScript
DESCRIPTION: Creates a new instance of the Lucid emulator with a predefined test account and initializes Lucid using this emulator instance. This sets up a mock blockchain environment for testing.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
// Create an emulator with a test account
const emulator = new Emulator([
  generateEmulatorAccount({
    lovelace: 80000000000n, // 80,000 ADA
  }),
]);

// Initialize Lucid with the emulator
const lucid = await Lucid(emulator, "Custom");
```

----------------------------------------

TITLE: Getting Policy IDs from CML MultiAsset (Effect)
DESCRIPTION: This method retrieves a list of all unique policy IDs present within a CML.MultiAsset instance. It returns an Effect resolving to a CML.PolicyIdList or a MultiAssetError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const keys: (
  instance: CML.MultiAsset,
) => Effect.Effect<CML.PolicyIdList, MultiAssetError>;
```

----------------------------------------

TITLE: Extract details from hex address using Effect - TypeScript
DESCRIPTION: Shows how to use the `fromHex` function to parse a hex encoded Cardano address string. It returns an `Effect` which is run synchronously to obtain the `AddressDetails`. Asserts verify the address tag, network ID, and the hex and bech32 representations. Requires `@lucid-evolution/experimental` and `effect`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/AddressDetails.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
import { AddressDetails } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = AddressDetails.fromHex(
  "019493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251",
);
const details = Effect.runSync(effect);
assert(details._tag === "BaseAddress");
assert(details.networkId === 1);
assert(typeof details.address.bech32 === "string");
assert(
  details.address.hex ===
    "019493315cd92eb5d8c4304e67b7e16ae36d61d34502694657811a2c8e337b62cfff6403a06a3acbc34f8c46003c69fe79a3628cefa9c47251",
);
```

----------------------------------------

TITLE: Applying Single Parameter to Plutus Script (TypeScript/Rust)
DESCRIPTION: Demonstrates how to apply a single parameter (an integer) to a PlutusV3 minting policy script using `applyParamsToScript`. Includes the corresponding Rust validator signature expecting one integer parameter.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/applying-parameters.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
const mintingPolicy = {
  type: "PlutusV3",
  script: applyParamsToScript(
    "5907945907910100...", // CBOR hex of the compiled script
    [10n] // Parameters
  ),
};
```

LANGUAGE: rust
CODE:
```
validator minting_policy(first_param: Int) { .. }
```

----------------------------------------

TITLE: Querying Datum of a Script UTxO (TypeScript)
DESCRIPTION: Demonstrates how to retrieve the datum attached to a specific script UTxO by first querying the UTxO using `lucid.utxosAt` and then using the `lucid.datumOf` convenience method with the retrieved UTxO object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_11

LANGUAGE: TypeScript
CODE:
```
const [scriptUtxo] = await lucid.utxosAt("addr_test...");
const datum = await lucid.datumOf(scriptUtxo);
```

----------------------------------------

TITLE: Run tests (pnpm)
DESCRIPTION: These commands are used to execute tests. The first command runs tests across all packages, while the second command filters and runs tests specifically for the '@lucid-evolution/lucid' package.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/README.md#_snippet_6

LANGUAGE: bash
CODE:
```
pnpm test
```

LANGUAGE: bash
CODE:
```
pnpm --filter @lucid-evolution/lucid test
```

----------------------------------------

TITLE: Constructing NewConstitution from JSON (Effect) TypeScript
DESCRIPTION: Deserializes a `NewConstitution` instance from its JSON string representation. Returns an `Effect` that resolves to the instance or fails with `NewConstitutionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NewConstitution.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.NewConstitution, NewConstitutionError>;
```

----------------------------------------

TITLE: Select Wallet from Address (Address-only) - Lucid Evolution - TypeScript
DESCRIPTION: Creates a limited wallet instance using only an address and its UTXOs. This wallet can be used for querying but cannot sign transactions, suitable for building transactions to be signed by another party.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_5

LANGUAGE: typescript
CODE:
```
const address = "addr_test...";
const utxos = await lucid.utxosAt(address);
lucid.selectWallet.fromAddress(address, utxos);
```

----------------------------------------

TITLE: Chain Deposit and Collect from Contract
DESCRIPTION: Shows how to chain a transaction that deposits funds to a smart contract address with an inline datum, followed by a transaction that collects from the contract using the output from the first transaction. Requires updating wallet state with `overrideUTxOs()` between chained transactions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/transaction-chaining.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
// Deposit to contract
const [newWalletUTxOs, contractOutputs, txSignBuilder] = await lucid
  .newTx()
  .pay.ToAddressWithData(
    contractAddress,
    { kind: "inline", value: datum },
    { lovelace: 10_000_000n }
  )
  .chain();

// Sign and submit
const signedTx = await txSignBuilder.sign.withWallet().complete();
await signedTx.submit();

// Update wallet state
lucid.overrideUTxOs(newWalletUTxOs);

// Collect from contract
const [newWalletUTxOs2, derivedOutputs2, txSignBuilder2] = await lucid
  .newTx()
  .collectFrom(contractOutputs, redeemer)
  .attach.SpendingValidator(validator)
  .chain();

// Sign and submit
const signedTx2 = await txSignBuilder2.sign.withWallet().complete();
await signedTx2.submit();

// Update wallet state again
lucid.overrideUTxOs(newWalletUTxOs2);
```

----------------------------------------

TITLE: Calculate Script Data Hash with Effect (TypeScript)
DESCRIPTION: Provides a safe wrapper function `calcScriptDataHash` that calculates the script data hash using CML. It returns an `Effect` type, indicating it can potentially fail with `CalcScriptDataHashError` or succeed with `CML.ScriptDataHash | undefined`. Requires CML types for inputs.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/calc_script_data_hash.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const calcScriptDataHash: (
  redeemers: CML.Redeemers,
  datums: CML.PlutusDataList,
  costModels: CML.CostModels,
  usedLangs: CML.LanguageList,
) => Effect.Effect<CML.ScriptDataHash | undefined, CalcScriptDataHashError>;
```

----------------------------------------

TITLE: Calculating Minimum Script Fee Safely (TypeScript)
DESCRIPTION: Provides a safe wrapper function using the Effect library to calculate the minimum script fee for a Cardano transaction, returning a `bigint` or an `MinScriptFeeError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/min_script_fee.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const minScriptFee: (\n  tx: CML.Transaction,\n  exUnitPrices: CML.ExUnitPrices,\n) => Effect.Effect<bigint, MinScriptFeeError>;
```

----------------------------------------

TITLE: Overriding Wallet UTXOs in Lucid Evolution
DESCRIPTION: Shows how to update the wallet's internal state with the new set of UTXOs obtained from a chained transaction. This is crucial for correctly constructing subsequent chained transactions that rely on the updated wallet balance.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/lucid/CHANGELOG.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
user.overrideUTxOs(newWalletInputs);
```

----------------------------------------

TITLE: Generating Ed25519 PrivateKey (Effect)
DESCRIPTION: Generates a new random standard Ed25519 private key, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PrivateKey.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const generateEd25519: () => Effect.Effect<
  CML.PrivateKey,
  PrivateKeyError
>;
```

----------------------------------------

TITLE: Set Network ID - TransactionBody - TypeScript
DESCRIPTION: Sets the network ID for a TransactionBody instance. Takes the instance and the CML.NetworkId as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_32

LANGUAGE: TypeScript
CODE:
```
export declare const setNetworkId: (
  instance: CML.TransactionBody,
  networkId: CML.NetworkId,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: Spending from a Script Address in Lucid TypeScript
DESCRIPTION: Demonstrates the process of finding a specific script UTxO, collecting it using `collectFrom` with a redeemer, attaching the necessary spending validator, and completing the transaction. Requires the script address, a redeemer, the validator object, and the `lucid-cardano` library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_6

LANGUAGE: typescript
CODE:
```
// Find the UTxO we want to spend
const allUTxOs = await lucid.utxosAt(scriptAddress);
const ownerUTxO = allUTxOs.find((utxo) => {
  if (utxo.datum) {
    const datum = Data.from(utxo.datum, DatumType);
    return datum.owner === publicKeyHash;
  }
});

// Spend script UTxO
const tx = await lucid
  .newTx()
  .collectFrom([ownerUTxO], redeemer) // Provide the redeemer argument
  .attach.SpendingValidator(spend_val) // Attach validator
  .complete();
```

----------------------------------------

TITLE: Constructing Value with Coin and MultiAsset (Effect)
DESCRIPTION: Static method to create a new Value instance from a bigint coin amount and a CML.MultiAsset instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  coin: bigint,
  multiasset: CML.MultiAsset,
) => Effect.Effect<CML.Value, ValueError>;
```

----------------------------------------

TITLE: Locking Funds with Datum Hash in Lucid TypeScript
DESCRIPTION: Shows how to construct a transaction to send funds to a script address (`pay.ToContract`) using a datum hash. The actual datum is not stored on-chain with the UTxO. Requires a script address, a datum hash, and the `lucid-cardano` library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_5

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToContract(scriptAddress, { hash: datumHash }, { lovelace: 10_000_000n })
  .complete();
```

----------------------------------------

TITLE: Managing Staking and Rewards in Lucid Emulator
DESCRIPTION: Shows how to perform common staking operations in the Lucid emulator, including registering a stake address, delegating to a pool, distributing rewards, querying status, and withdrawing rewards.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_5

LANGUAGE: typescript
CODE:
```
// Register stake address
const registerTx = await lucid
  .newTx()
  .registerStake(rewardAddress)
  .complete();
await registerTx.sign.withWallet().complete().submit();

// Delegate to a stake pool
const delegateTx = await lucid
  .newTx()
  .delegateTo(rewardAddress, "pool1...")
  .complete();
await delegateTx.sign.withWallet().complete().submit();

// Distribute rewards to all delegated stake addresses
emulator.distributeRewards(100000000n);  // 100 ADA in rewards

// Query delegation status and rewards
const delegation = await emulator.getDelegation(rewardAddress);
console.log("Delegated to:", delegation.poolId);
console.log("Rewards available:", delegation.rewards);

// Withdraw rewards
const withdrawTx = await lucid
  .newTx()
  .withdraw(rewardAddress, delegation.rewards)
  .complete();
await withdrawTx.sign.withWallet().complete().submit();
```

----------------------------------------

TITLE: Drafting Transaction from TxRedeemerBuilder (TypeScript)
DESCRIPTION: Drafts a complete CML.Transaction from a TxRedeemerBuilder instance. This method is wrapped in an Effect, returning the transaction on success or a TxRedeemerBuilderError on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TxRedeemerBuilder.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const draftTx: (
  instance: CML.TxRedeemerBuilder,
) => Effect.Effect<CML.Transaction, TxRedeemerBuilderError>;
```

----------------------------------------

TITLE: Setting up Lucid for YACI DevKit Custom Network (TypeScript)
DESCRIPTION: Configures a custom network type ("Custom") for YACI DevKit by defining slot settings (zero time, zero slot, slot length). Then, initializes Lucid using the Kupmios provider pointing to the local DevKit endpoints and specifying the "Custom" network type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_6

LANGUAGE: TypeScript
CODE:
```
// Configure custom network slot settings for YACI DevKit
SLOT_CONFIG_NETWORK["Custom"] = {
  zeroTime: 1664060800000, // Unix timestamp in milliseconds
  zeroSlot: 0,
  slotLength: 1000,
};

const lucid = await Lucid(
  new Kupmios("http://localhost:1442", "http://localhost:1337"),
  "Custom" // Use custom network type for DevKit
);
```

----------------------------------------

TITLE: Creating PlutusData from CBOR Hex (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object from a hexadecimal string representing CBOR encoded data. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Function Naming Convention Example (from*, *OrThrow) - TypeScript
DESCRIPTION: Provides a concrete example demonstrating the recommended naming convention for functions that perform serialization or similar transformations, showing both an Effect-based version (`fromBytes`) and its corresponding throwing version (`fromBytesOrThrow`).
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_8

LANGUAGE: ts
CODE:
```
// Effect-based version
export const fromBytes: SerdeImpl.FromBytes<KeyHash, KeyHashError> = /* ... */;

// Throwing version
export const fromBytesOrThrow = (bytes: Uint8Array) => /* ... */;
```

----------------------------------------

TITLE: Convert ProtocolParamUpdate to Canonical CBOR Hex (TypeScript)
DESCRIPTION: Converts a ProtocolParamUpdate instance into its canonical CBOR hexadecimal string representation. Returns an Effect yielding a string or a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_52

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<string, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Serialize StakeRegistration To CBOR Hex CML TypeScript
DESCRIPTION: Method to serialize a StakeRegistration instance into a CBOR hexadecimal string. Returns an Effect that may fail with a StakeRegistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeRegistration.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.StakeRegistration,
) => Effect.Effect<string, StakeRegistrationError>;
```

----------------------------------------

TITLE: Convert Block to Canonical CBOR Hex (Effect) - TypeScript
DESCRIPTION: Converts a CML Block instance into its canonical CBOR hexadecimal representation. This operation is wrapped in an Effect, indicating it may involve side effects or handle errors via `BlockError`. It requires a `CML.Block` instance as input and returns a string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Block.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.Block,
) => Effect.Effect<string, BlockError>;
```

----------------------------------------

TITLE: Converting TransactionInput to JSON String (Effect)
DESCRIPTION: Converts a CML.TransactionInput instance into a JSON string using an Effect wrapper, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInput.ts.md#_snippet_28

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.TransactionInput,
) => Effect.Effect<string, TransactionInputError>;
```

----------------------------------------

TITLE: Convert ProposalProcedure to Canonical CBOR Hex (Effect)
DESCRIPTION: Provides a function to serialize a CML.ProposalProcedure instance into its canonical CBOR hexadecimal string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedure.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ProposalProcedure,
) => Effect.Effect<string, ProposalProcedureError>;
```

----------------------------------------

TITLE: Constructing PrivateKey from Bech32 (Effect)
DESCRIPTION: Parses a Bech32 encoded string into a CML PrivateKey instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PrivateKey.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.PrivateKey, PrivateKeyError>;
```

----------------------------------------

TITLE: Set Reference Script on Builder (Effect) - TypeScript
DESCRIPTION: Method to set a reference script (CML.Script) for the transaction output. It returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputBuilder.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const withReferenceScript: (
  instance: CML.TransactionOutputBuilder,
  scriptRef: CML.Script,
) => Effect.Effect<CML.TransactionOutputBuilder, TransactionOutputBuilderError>;
```

----------------------------------------

TITLE: Querying Protocol Parameters using Provider Call (TypeScript)
DESCRIPTION: Shows how to fetch the current Cardano network protocol parameters using the provider method `lucid.provider.getProtocolParameters`. These parameters define network rules, costs, and constraints.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_12

LANGUAGE: TypeScript
CODE:
```
const protocolParameters = await lucid.provider.getProtocolParameters();
```

----------------------------------------

TITLE: Convert ProposalProcedure to Canonical CBOR Bytes (Effect)
DESCRIPTION: Provides a function to serialize a CML.ProposalProcedure instance into its canonical CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedure.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.ProposalProcedure,
) => Effect.Effect<Uint8Array, ProposalProcedureError>;
```

----------------------------------------

TITLE: Converting RegCert to Canonical CBOR Bytes (Effect) - TypeScript
DESCRIPTION: Converts a RegCert instance into its canonical CBOR byte representation. This method returns an Effect, handling potential errors during the serialization process. It requires a RegCert instance as input and returns a Uint8Array.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RegCert.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.RegCert,
) => Effect.Effect<Uint8Array, RegCertError>;
```

----------------------------------------

TITLE: Multiple Recipients - Lucid Evolution - TypeScript
DESCRIPTION: Shows how to chain multiple `pay.ToAddress` calls within a single transaction to send ADA to several different recipients.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_testa...", { lovelace: 5000000n })
  .pay.ToAddress("addr_testb...", { lovelace: 5000000n })
  .pay.ToAddress("addr_testc...", { lovelace: 5000000n })
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Safely Decoding Plutus Data with Schema (TypeScript)
DESCRIPTION: Provides a safe way to decode an unknown value from a Plutus Data Constructor to a TypeScript type using a schema. Returns an Either type for explicit error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_6

LANGUAGE: ts
CODE:
```
export declare const decodeDataEither: <Source, Target extends Data>(
  input: unknown,
  schema: Schema.Schema<Source, Target>,
  options?: SchemaAST.ParseOptions,
) => Either.Either<Source, ParseError>;
```

----------------------------------------

TITLE: Set Plutus V3 Scripts - ConwayFormatAuxData (TypeScript)
DESCRIPTION: Sets the list of Plutus V3 scripts for a ConwayFormatAuxData instance. This operation is wrapped in an Effect, which may fail with a ConwayFormatAuxDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatAuxData.ts.md#_snippet_19

LANGUAGE: TypeScript
CODE:
```
export declare const setPlutusV3Scripts: (
  instance: CML.ConwayFormatAuxData,
  plutusV3Scripts: CML.PlutusV3ScriptList,
) => Effect.Effect<void, ConwayFormatAuxDataError>;
```

----------------------------------------

TITLE: Creating CML MultiAsset (Effect)
DESCRIPTION: This static method creates a new instance of the CML.MultiAsset type. It returns an Effect, indicating that the operation is potentially asynchronous or can fail, wrapping the result or a MultiAssetError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<CML.MultiAsset, MultiAssetError>;
```

----------------------------------------

TITLE: Constructing TransactionUnspentOutput with Inputs/Outputs (Effect)
DESCRIPTION: Static method to create a new TransactionUnspentOutput from a TransactionInput and TransactionOutput, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  input: CML.TransactionInput,
  output: CML.TransactionOutput,
) => Effect.Effect<CML.TransactionUnspentOutput, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Creating CML AuxiliaryData from ShelleyMA Format (Effect)
DESCRIPTION: Static method to create AuxiliaryData specifically for the ShelleyMA era format, wrapped in an Effect. Requires a CML.ShelleyMAFormatAuxData object as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const newShelleyMa: (
  shelleyMa: CML.ShelleyMAFormatAuxData,
) => Effect.Effect<CML.AuxiliaryData, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Creating TransactionWitnessSet from CBOR Hex (Effect)
DESCRIPTION: Deserializes a TransactionWitnessSet from a hexadecimal string representing its CBOR encoding. This function returns an Effect that can capture parsing errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSet.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.TransactionWitnessSet, TransactionWitnessSetError>;
```

----------------------------------------

TITLE: Clone Lucid Evolution Repository
DESCRIPTION: Clones the Lucid Evolution GitHub repository to your local machine.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/README.md#_snippet_2

LANGUAGE: bash
CODE:
```
git clone https://github.com/Anastasia-Labs/lucid-evolution.git
```

----------------------------------------

TITLE: Query Wallet Delegation Status - Lucid Evolution - TypeScript
DESCRIPTION: Retrieves the stake delegation status of the currently selected wallet. This includes information about the stake pool the wallet is delegated to, if any.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_8

LANGUAGE: typescript
CODE:
```
const delegation = await lucid.wallet().getDelegation();
```

----------------------------------------

TITLE: Creating Native Script Minting Policy (Lucid, TypeScript)
DESCRIPTION: This snippet demonstrates how to create a native script minting policy using Lucid. It combines a signature requirement from the wallet's address with a time-lock constraint using the 'before' script type. The policy requires both conditions to be met for minting or burning.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_0

LANGUAGE: TypeScript
CODE:
```
const address = await lucid.wallet().address();

const mintingPolicy = scriptFromNative({
  type: "all",
  scripts: [
    { type: "sig", keyHash: paymentCredentialOf(address).hash },
    {
      type: "before",
      slot: unixTimeToSlot(lucid.config().network, Date.now() + 1000000),
    },
  ],
});
```

----------------------------------------

TITLE: Initializing TransactionBuilder (Safe)
DESCRIPTION: Static method to create a new instance of the TransactionBuilder using a configuration object. Returns an Effect wrapped result, indicating it's part of an effect system.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  cfg: CML.TransactionBuilderConfig,
) => Effect.Effect<CML.TransactionBuilder, TransactionBuilderError>;
```

----------------------------------------

TITLE: Create Block with Effect (TypeScript)
DESCRIPTION: Static method _new of Block. Creates a new Block instance from its components, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Block.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  header: CML.Header,
  transactionBodies: CML.TransactionBodyList,
  transactionWitnessSets: CML.TransactionWitnessSetList,
  auxiliaryDataSet: CML.MapTransactionIndexToAuxiliaryData,
  invalidTransactions: Uint16Array,
) => Effect.Effect<CML.Block, BlockError>;
```

----------------------------------------

TITLE: Create ScriptPubkey from CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Provides a static method to deserialize a ScriptPubkey instance from its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptPubkey.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.ScriptPubkey, ScriptPubkeyError>;
```

----------------------------------------

TITLE: Constructing PlutusV1Script from JSON (TypeScript)
DESCRIPTION: Static method to create a PlutusV1Script instance from a JSON string. Returns an Effect that encapsulates the result or a PlutusV1ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV1Script.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.PlutusV1Script, PlutusV1ScriptError>;
```

----------------------------------------

TITLE: Register Script-Based DRep - Lucid Evolution - TypeScript
DESCRIPTION: This snippet shows how to register a stake address as a Delegated Representative (DRep) and simultaneously attach a script to it using `attach.Script`. This enables programmatic voting based on the logic defined in the script.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_10

LANGUAGE: TypeScript
CODE:
```
await lucid.newTx()
  .register.DRep(rewardAddress)
  .attach.Script(script)
  .complete();
```

----------------------------------------

TITLE: Calculate Script Data Hash (Safe) - CML Utils - TypeScript
DESCRIPTION: Provides a safe, Effect-wrapped function to calculate the script data hash. It takes transaction witnesses and cost models as input and returns an Effect that resolves to the script data hash (or undefined) or fails with a CalcScriptDataHashFromWitnessError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/calc_script_data_hash_from_witness.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const calcScriptDataHashFromWitness: (
  witnesses: CML.TransactionWitnessSet,
  costModels: CML.CostModels,
) => Effect.Effect<
  CML.ScriptDataHash | undefined,
  CalcScriptDataHashFromWitnessError
>;
```

----------------------------------------

TITLE: Creating PlutusData from CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object from a Uint8Array containing CBOR encoded data. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Serialize PlutusData to Canonical CBOR Hex - TypeScript
DESCRIPTION: Serializes a PlutusData instance into its canonical CBOR hexadecimal string representation. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_25

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.PlutusData,
) => Effect.Effect<string, PlutusDataError>;
```

----------------------------------------

TITLE: Initializing a Spending Validator and Address in Lucid TypeScript
DESCRIPTION: Explains how to define a `SpendingValidator` object with its type and script (CBOR format) and derive its script address using `lucid.utils.validatorToAddress`. Requires a compiled validator script and the `lucid-cardano` library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const spend_val: SpendingValidator = {
  type: "PlutusV3",
  script: "59099a590997010000...", // CBOR format from plutus.json
};

const scriptAddress = lucid.utils.validatorToAddress(validator);
```

----------------------------------------

TITLE: Constructing Preprod NetworkInfo (Effect)
DESCRIPTION: Static method to create a NetworkInfo instance configured for the Cardano preprod testnet. Returns an Effect that resolves to a NetworkInfo instance or a NetworkInfoError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NetworkInfo.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const preprod: () => Effect.Effect<
  CML.NetworkInfo,
  NetworkInfoError
>;
```

----------------------------------------

TITLE: Querying Datum by Hash using Convenience Method (TypeScript)
DESCRIPTION: Illustrates fetching a datum by its hash using the convenience method `lucid.datumOf`. This method simplifies retrieving datum data associated with a hash.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_9

LANGUAGE: TypeScript
CODE:
```
const datum = await lucid.datumOf("<datum_hash>");
```

----------------------------------------

TITLE: Install Lucid Evolution Package
DESCRIPTION: Installs the main `@lucid-evolution/lucid` package using pnpm. This package includes all other components of the library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/README.md#_snippet_0

LANGUAGE: bash
CODE:
```
pnpm i @lucid-evolution/lucid
```

----------------------------------------

TITLE: minFee Function Signature (TypeScript)
DESCRIPTION: Provides a safe wrapper around the core `min_fee` logic, returning an `Effect.Effect` that handles potential errors using the `MinFeeError` class. It calculates the minimum fee for a transaction given transaction details, linear fee parameters, execution unit prices, and total reference script size.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/min_fee.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const minFee: (
  tx: CML.Transaction,
  linearFee: CML.LinearFee,
  exUnitPrices: CML.ExUnitPrices,
  totalRefScriptSize: bigint,
) => Effect.Effect<bigint, MinFeeError>;
```

----------------------------------------

TITLE: Creating Test Accounts for Lucid Emulator in TypeScript
DESCRIPTION: Demonstrates how to generate test accounts for the emulator using helper functions, supporting both seed phrases and private keys. Shows how to select these accounts within Lucid for transaction building.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
// Generate account with seed phrase (can access wallet features)
const seedAccount = generateEmulatorAccount({
  lovelace: 75000000000n,
});

// Generate account from private key
const privateKeyAccount = generateEmulatorAccountFromPrivateKey({
  lovelace: 90000000000n,
});

// Use the account with Lucid
lucid.selectWallet.fromSeed(seedAccount.seedPhrase);
// or
lucid.selectWallet.fromPrivateKey(privateKeyAccount.privateKey);
```

----------------------------------------

TITLE: Constructing SignedTxBuilder without Data using Effect in TypeScript
DESCRIPTION: Creates a new SignedTxBuilder instance without auxiliary data. It requires the transaction body, witness set builder, and validity status, returning an Effect that resolves to the SignedTxBuilder or fails with a SignedTxBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SignedTxBuilder.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const newWithoutData: (
  body: CML.TransactionBody,
  witnessSet: CML.TransactionWitnessSetBuilder,
  isValid: boolean,
) => Effect.Effect<CML.SignedTxBuilder, SignedTxBuilderError>;
```

----------------------------------------

TITLE: Deploy Reference Script with Lucid (TypeScript)
DESCRIPTION: This snippet demonstrates how to deploy a script to an address using the Lucid library, storing the script itself as a reference within the transaction output (UTxO). It involves creating a new transaction, paying to an address with inline datum and lovelace, and including the script as the reference.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/reference-scripts.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
// Deploy a script as a reference script
const deployScriptTx = await lucid
  .newTx()
  .pay.ToAddressWithData(
    scriptAddress,
    { kind: "inline", value: datum },
    { lovelace: 5_000_000n },
    script // The script to be stored as a reference
  )
  .complete();
```

----------------------------------------

TITLE: Defining PaymentAddress Type Alias (TypeScript)
DESCRIPTION: Defines the `PaymentAddress` type alias in TypeScript. It uses `Schema.Schema.Type` to derive the type from the corresponding schema, representing a bech32 formatted payment address string. This type ensures strong typing for address values.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/PaymentAddress.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export type PaymentAddress = Schema.Schema.Type<typeof PaymentAddress>;
```

----------------------------------------

TITLE: Delegate to Pool and DRep - Lucid Evolution - TypeScript
DESCRIPTION: This convenience function facilitates delegating both staking power to a stake pool and voting power to a DRep within a single transaction using Lucid Evolution. It assumes the stake address is already registered.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_3

LANGUAGE: TypeScript
CODE:
```
await lucid
  .newTx()
  .delegate.VoteToPoolAndDrep(rewardAddress, poolId, drepCredential)
  .complete();
```

----------------------------------------

TITLE: Querying Datum by Hash using Provider Call (TypeScript)
DESCRIPTION: Shows how to fetch a datum by its hash directly using the provider method `lucid.provider.getDatum`. This is the direct provider interaction for retrieving datum data.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/instantiate-evolution.mdx#_snippet_10

LANGUAGE: TypeScript
CODE:
```
const datum = await lucid.provider.getDatum("<datum_hash>");
```

----------------------------------------

TITLE: Inserting Value into MapStakeCredentialToDeltaCoin with Effect (TypeScript)
DESCRIPTION: Method to insert or update a key-value pair (`CML.Credential`, `CML.Int`) in the map instance. It returns an `Effect` that resolves to the previous value (`CML.Int` or `undefined`) or an `MapStakeCredentialToDeltaCoinError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MapStakeCredentialToDeltaCoin.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const insert: (
  instance: CML.MapStakeCredentialToDeltaCoin,
  key: CML.Credential,
  value: CML.Int,
) => Effect.Effect<CML.Int | undefined, MapStakeCredentialToDeltaCoinError>;
```

----------------------------------------

TITLE: Creating Map Data Type (Lucid Evolution, TypeScript)
DESCRIPTION: Creates a Plutus Data Map type from an array of key-value pairs. This function is used to represent key-value associations where both keys and values are Plutus Data elements. It takes an array of objects with 'k' and 'v' properties (both Data) and returns a Map object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_4

LANGUAGE: typescript
CODE:
```
export declare const mkMap: <
  const Pairs extends ReadonlyArray<{ k: Data; v: Data }>,
>(
  value: Pairs,
) => Map<Pairs>;
```

LANGUAGE: typescript
CODE:
```
import { Data } from "@lucid-evolution/experimental";

const myMap = Data.mkMap([
  { k: Data.mkByte("cafe01"), v: Data.mkInt(42n) },
  { k: Data.mkByte("deadbeef"), v: Data.mkByte("cafe01") },
]);
```

----------------------------------------

TITLE: Creating 'ScriptNOfK' NativeScript (Effect) - TypeScript
DESCRIPTION: Constructs a 'ScriptNOfK' NativeScript requiring at least 'n' of the provided sub-scripts to be satisfied. Returns an Effect that may contain the NativeScript or a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const newScriptNOfK: (
  n: bigint,
  nativeScripts: CML.NativeScriptList,
) => Effect.Effect<CML.NativeScript, NativeScriptError>;
```

----------------------------------------

TITLE: Creating BlockHeaderHash from Bech32 (Safe) - TypeScript
DESCRIPTION: Creates a BlockHeaderHash instance from a Bech32 encoded string. This operation is wrapped in an Effect, allowing for structured error handling using the BlockHeaderHashError type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockHeaderHash.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.BlockHeaderHash, BlockHeaderHashError>;
```

----------------------------------------

TITLE: Building a Transaction with Multiple Validators (Lucid, TypeScript)
DESCRIPTION: This snippet constructs a transaction using the Lucid library that spends multiple script UTxOs (associated with different spending validators) and also mints assets using a minting policy. It attaches the required spending validators and the minting policy to the transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/multi-validator-interactions.mdx#_snippet_0

LANGUAGE: TypeScript
CODE:
```
const tx = await lucid
  .newTx()
  .collectFrom([scriptUtxoA, scriptUtxoB])
  .collectFrom([scriptUtxoC])
  .collectFrom([scriptUtxoD])
  .mintAssets({ [plutusPolicyId]: 10n })
  .attach.SpendingValidator(spendingScript1)
  .attach.SpendingValidator(spendingScript2)
  .attach.MintingPolicy(mintingPolicy)
  .complete();
```

----------------------------------------

TITLE: Generate Seed Phrase - Lucid Evolution - TypeScript
DESCRIPTION: Generates a new BIP-39 compliant seed phrase (mnemonic) using the `generateSeedPhrase` function from the Lucid Evolution library. This phrase can be used to restore a wallet.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
import { generateSeedPhrase } from "@lucid-evolution/lucid";

const seedPhrase = generateSeedPhrase(); // BIP-39
console.log(seedPhrase);
```

----------------------------------------

TITLE: Constructing StakeDeregistration from CBOR Bytes (Safe)
DESCRIPTION: Deserializes a StakeDeregistration instance from a Uint8Array containing CBOR bytes. The operation is wrapped in an Effect and may fail with a StakeDeregistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeDeregistration.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.StakeDeregistration, StakeDeregistrationError>;
```

----------------------------------------

TITLE: Creating PlutusData from Integer (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object from a CML.BigInteger object. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const newInteger: (
  bigInt: CML.BigInteger,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Using TSchema.Array in TypeScript
DESCRIPTION: Demonstrates how to create a schema for arrays with Plutus list type annotation using TSchema.Array. It shows encoding and decoding an array of byte arrays (represented as hex strings) to and from Plutus Data, including CBOR encoding and decoding.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const TokenList = TSchema.Array(TSchema.ByteArray);
type TokenListType = typeof TokenList.Type; // string[]

const encoded = Data.encodeDataOrThrow(["deadbeef", "cafe"], TokenList);
assert(encoded._tag === "List");
assert(encoded.list.length === 2);
assert(Data.isEqual(encoded.list[0], Data.mkByte("deadbeef")));
assert(Data.isEqual(encoded.list[1], Data.mkByte("cafe")));

const decoded = Data.decodeDataOrThrow(encoded, TokenList);
assert(Array.isArray(decoded));
assert(decoded.length === 2);
assert(decoded[0] === "deadbeef");
assert(decoded[1] === "cafe");

// CBOR encoding and decoding
const cborHex = Data.encodeCBOROrThrow(["deadbeef", "cafe"], TokenList);
assert(cborHex === "9f44deadbeef42cafeff");

const decodedFromCBOR = Data.decodeCBOROrThrow(cborHex, TokenList);
assert(decodedFromCBOR[0] === "deadbeef");
assert(decodedFromCBOR[1] === "cafe");
```

----------------------------------------

TITLE: fromBech32
DESCRIPTION: Static method fromBech32 of Ed25519KeyHash. Creates an Ed25519KeyHash instance from a Bech32 encoded string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519KeyHash.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.Ed25519KeyHash, Ed25519KeyHashError>;
```

----------------------------------------

TITLE: Constructing Address from Bech32 (Safe)
DESCRIPTION: Creates an Address instance from a Bech32 encoded string. Returns an Effect that resolves to the Address or an AddressError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bechStr: string,
) => Effect.Effect<CML.Address, AddressError>;
```

----------------------------------------

TITLE: Constructing SignedTxBuilder with Data using Effect in TypeScript
DESCRIPTION: Creates a new SignedTxBuilder instance including auxiliary data. It takes the transaction body, witness set builder, validity status, and auxiliary data as input and returns an Effect that resolves to the SignedTxBuilder or fails with a SignedTxBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SignedTxBuilder.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const newWithData: (
  body: CML.TransactionBody,
  witnessSet: CML.TransactionWitnessSetBuilder,
  isValid: boolean,
  auxiliaryData: CML.AuxiliaryData,
) => Effect.Effect<CML.SignedTxBuilder, SignedTxBuilderError>;
```

----------------------------------------

TITLE: Constructing Zero Value (Effect)
DESCRIPTION: Static method to create a Value instance representing zero Lovelace and no multiassets, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const zero: () => Effect.Effect<CML.Value, ValueError>;
```

----------------------------------------

TITLE: Creating Daedalus Bootstrap Witness with Effect (TypeScript)
DESCRIPTION: Provides a safe wrapper function using the Effect library to create a Daedalus bootstrap witness, handling potential errors within the Effect context. Requires transaction body hash, Byron address, and legacy Daedalus private key.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/make_daedalus_bootstrap_witness.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const makeDaedalusBootstrapWitness: (
  txBodyHash: CML.TransactionHash,
  addr: CML.ByronAddress,
  key: CML.LegacyDaedalusPrivateKey,
) => Effect.Effect<CML.BootstrapWitness, MakeDaedalusBootstrapWitnessError>;
```

----------------------------------------

TITLE: Encoding to CBOR Hex String with Schema (TypeScript)
DESCRIPTION: Converts a TypeScript value into a CBOR hex string. Can optionally use a schema and produce canonical CBOR.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_8

LANGUAGE: ts
CODE:
```
export declare const encodeCBOROrThrow: <Source, Target extends Data>(
  input: unknown,
  schema?: Schema.Schema<Source, Target>,
  options?: { canonical?: boolean; parseOptions?: SchemaAST.ParseOptions },
) => string;
```

LANGUAGE: ts
CODE:
```
import { Data, TSchema } from "@lucid-evolution/experimental";

const Token = TSchema.Struct({
  policyId: TSchema.ByteArray,
  assetName: TSchema.ByteArray,
  amount: TSchema.Integer,
});

const token = {
  policyId: "deadbeef",
  assetName: "cafe",
  amount: 1000n,
};

// Convert to canonical CBOR
const cbor = Data.encodeCBOROrThrow(token, Token, { canonical: true });
```

----------------------------------------

TITLE: Define Schema Composition Function in TypeScript
DESCRIPTION: Presents the overloaded TypeScript signature for the `compose` function. This function is used to create a new schema that transforms data from one schema type to another, allowing for chaining or combining schema operations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_19

LANGUAGE: TypeScript
CODE:
```
export declare const compose: {
  <
    To extends Schema.Schema.Any,
    From extends Schema.Schema.Any,
    C extends Schema.Schema.Type<From>,
  >(
    to: To &
      Schema.Schema<Schema.Schema.Type<To>, C, Schema.Schema.Context<To>>,
  ): (from: From) => Schema.transform<From, To>;
  <To extends Schema.Schema.Any>(
    to: To,
  ): <From extends Schema.Schema.Any, B extends Schema.Schema.Encoded<To>>(
    from: From &
      Schema.Schema<
        B,
        Schema.Schema.Encoded<From>,
        Schema.Schema.Context<From>
      >,
  ) => Schema.transform<From, To>;
  <To extends Schema.Schema.Any>(
    to: To,
    options?: { readonly strict: true },
  ): <From extends Schema.Schema.Any>(
    from: From &
      Schema.Schema<
        Schema.Schema.Encoded<To>,
        Schema.Schema.Encoded<From>,
        Schema.Schema.Context<From>
      >,
  ) => Schema.transform<From, To>;
  <To extends Schema.Schema.Any>(
    to: To,
    options: { readonly strict: false },
  ): <From extends Schema.Schema.Any>(from: From) => Schema.transform<From, To>;
  <
    From extends Schema.Schema.Any,
    To extends Schema.Schema.Any,
    C extends Schema.Schema.Type<From>,
  >(
    from: From,
    to: To &
      Schema.Schema<Schema.Schema.Type<To>, C, Schema.Schema.Context<To>>,
  ): Schema.transform<From, To>;
  <
    From extends Schema.Schema.Any,
    B extends Schema.Schema.Encoded<To>,
    To extends Schema.Schema.Any,
  >(
    from: From &
      Schema.Schema<
        B,
        Schema.Schema.Encoded<From>,
        Schema.Schema.Context<From>
      >,
    to: To,
  ): Schema.transform<From, To>;
  <From extends Schema.Schema.Any, To extends Schema.Schema.Any>(
    from: From &
      Schema.Schema<
        Schema.Schema.Encoded<To>,
        Schema.Schema.Encoded<From>,
        Schema.Schema.Context<From>
      >,
    to: To,
    options?: { readonly strict: true },
  ): Schema.transform<From, To>;
  <From extends Schema.Schema.Any, To extends Schema.Schema.Any>(
    from: From,
    to: To,
    options: { readonly strict: false },
  ): Schema.transform<From, To>;
};
```

----------------------------------------

TITLE: Serialize PlutusData to JSON - TypeScript
DESCRIPTION: Serializes a PlutusData instance into a JSON string representation. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_30

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.PlutusData,
) => Effect.Effect<string, PlutusDataError>;
```

----------------------------------------

TITLE: Define KEYHASH_BYTES_LENGTH Constant (TypeScript)
DESCRIPTION: Defines the constant representing the standard length in bytes for a KeyHash.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/KeyHash.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const KEYHASH_BYTES_LENGTH: 28;
```

----------------------------------------

TITLE: Getting Explicit Output from TransactionBuilder (TypeScript)
DESCRIPTION: Documents the getExplicitOutput method of TransactionBuilder. This method returns an Effect containing the explicit output as a CML.Value or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_25

LANGUAGE: TypeScript
CODE:
```
export declare const getExplicitOutput: (
  instance: CML.TransactionBuilder,
) => Effect.Effect<CML.Value, TransactionBuilderError>;
```

----------------------------------------

TITLE: Checking PaymentAddress Validity (TypeScript)
DESCRIPTION: Declares the `isPaymentAddress` function in TypeScript. This function takes an unknown value `u` and optional `overrideOptions` to determine if `u` is a valid `PaymentAddress` string, returning a type predicate `u is string & Brand<"PaymentAddress">`. It's used for runtime validation of address strings.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/PaymentAddress.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const isPaymentAddress: (
  u: unknown,
  overrideOptions?: ParseOptions | number,
) => u is string & Brand<"PaymentAddress">;
```

----------------------------------------

TITLE: Serializing CML Transaction to Canonical CBOR Hex (Safe) - TypeScript
DESCRIPTION: Serializes a CML Transaction instance into its canonical CBOR hexadecimal string representation. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.Transaction,
) => Effect.Effect<string, TransactionError>;
```

----------------------------------------

TITLE: Applying Nested Complex Parameter (OutputReference) to Plutus Script (TypeScript)
DESCRIPTION: Provides an example of applying a nested complex type parameter, demonstrating how to construct a `Constr` representing an `OutputReference` where its components are also wrapped in `Constr` or handled appropriately for Plutus/Aiken's internal structure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/applying-parameters.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const txID = new Constr(0, [String(utxo.txHash)]);
const txIdx = BigInt(utxo.outputIndex);
const oRef = new Constr(0, [txID, txIdx]);

const yourValidator = {
  type: "PlutusV3",
  script: applyParamsToScript(
    "5907945907910103...",
    [oRef] // Parameters
  ),
};
```

----------------------------------------

TITLE: Initializing KoiosProvider - After v0.1.83 (URL and Token)
DESCRIPTION: This snippet shows the updated syntax for initializing the KoiosProvider in version 0.1.83 and later, allowing for an optional bearer token to be provided.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/provider/CHANGELOG.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
const koios = new KoiosProvider("<koios-api-url>", "<koios-bearer-token>");
```

----------------------------------------

TITLE: Build Transaction with Selected Redeemer (Lucid/TypeScript)
DESCRIPTION: Demonstrates building a transaction using the Lucid library. It shows how to use `collectFrom` with the 'selected' redeemer builder for script inputs and also how to collect inputs from regular addresses. The transaction includes attaching a spending validator, paying to a contract, paying to an address, and adding a signer.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/redeemer-indexing.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const tx = await lucid
    .newTx()
    .collectFrom(scriptInputs, redeemer)
    .attach.SpendingValidator(script)
    .collectFrom(randomInputs)
    .pay.ToContract("scriptAddress", datum, { lovelace: 10_000000n })
    .pay.ToContract("scriptAddress", datum, { lovelace: 20_000000n })
    .pay.ToContract("scriptAddress", datum, { lovelace: 40_000000n })
    .pay.ToAddress("randomAddress", { lovelace: 30_000000n })
    .pay.ToAddress("randomAddress", { lovelace: 50_000000n })
    .pay.ToAddress("randomAddress", { lovelace: 60_000000n })
    .addSigner("randomAddress")
    .complete();
```

----------------------------------------

TITLE: Using TSchema.ByteArray in TypeScript
DESCRIPTION: Shows how to use TSchema.ByteArray to create a schema for byte arrays, which are represented as hex strings in TypeScript and transformed into Plutus Data ByteArrays. The example covers encoding, decoding, and CBOR handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const Token = TSchema.ByteArray;
type TokenType = typeof Token.Type; // string

const encoded = Data.encodeDataOrThrow("deadbeef", Token);
assert(encoded._tag === "ByteArray");
assert(encoded.bytearray === "deadbeef");

const decoded = Data.decodeDataOrThrow(encoded, Token);
assert(decoded === "deadbeef");

// CBOR encoding and decoding
const cborHex = Data.encodeCBOROrThrow("deadbeef", Token);
assert(cborHex === "44deadbeef");

const decodedFromCBOR = Data.decodeCBOROrThrow(cborHex, Token);
assert(decodedFromCBOR === "deadbeef");
```

----------------------------------------

TITLE: Using TSchema.Integer in TypeScript
DESCRIPTION: Demonstrates the usage of TSchema.Integer for creating schemas for integer values, which are represented as BigInt in TypeScript and transformed into Plutus Data Integers. The example includes encoding, decoding, and CBOR handling for BigInt values.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const Token = TSchema.Integer;
type TokenType = typeof Token.Type; // bigint

const encoded = Data.encodeDataOrThrow(1000n, Token);
assert(encoded._tag === "Integer");
assert(encoded.integer === 1000n);

const decoded = Data.decodeDataOrThrow(encoded, Token);
assert(decoded === 1000n);

// CBOR encoding and decoding
const cborHex = Data.encodeCBOROrThrow(1000n, Token);
assert(cborHex === "1903e8");

const decodedFromCBOR = Data.decodeCBOROrThrow(cborHex, Token);
assert(decodedFromCBOR === 1000n);
```

----------------------------------------

TITLE: Adding Value with Effect to Transaction Output Amount Builder in TypeScript
DESCRIPTION: Adds a specific CML.Value amount to the transaction output being built, returning the modified builder within an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputAmountBuilder.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const withValue: (
  instance: CML.TransactionOutputAmountBuilder,
  amount: CML.Value,
) => Effect.Effect<
  CML.TransactionOutputAmountBuilder,
  TransactionOutputAmountBuilderError
>;
```

----------------------------------------

TITLE: Running All Aiken Tests (sh)
DESCRIPTION: Executes the `aiken check` command to run all tests defined within the Aiken project. This is the standard way to verify the project's functionality and ensure code correctness.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/lucid/test/specs/contracts/README.md#_snippet_3

LANGUAGE: sh
CODE:
```
aiken check
```

----------------------------------------

TITLE: Build Transaction with TransactionBuilder (TypeScript)
DESCRIPTION: Finalizes and builds the transaction using the specified change selection algorithm and change address. Requires the builder instance, algorithm, and address. Returns an Effect containing the signed transaction builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const build: (
  instance: CML.TransactionBuilder,
  algo: CML.ChangeSelectionAlgo,
  changeAddress: CML.Address,
) => Effect.Effect<CML.SignedTxBuilder, TransactionBuilderError>;
```

----------------------------------------

TITLE: Enter Nix Development Environment (Bash)
DESCRIPTION: Executes the `nix develop` command to enter the project's defined development shell, providing access to necessary tools and dependencies.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/uplc/README.md#_snippet_0

LANGUAGE: bash
CODE:
```
nix develop
```

----------------------------------------

TITLE: Add Output to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a transaction output to the builder. Requires the builder instance and the result of a single output builder. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_9

LANGUAGE: typescript
CODE:
```
export declare const addOutput: (
  instance: CML.TransactionBuilder,
  builderResult: CML.SingleOutputBuilderResult,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Constructing UntaggedRedeemer with Effect TS
DESCRIPTION: Static method to create a new UntaggedRedeemer instance using Effect TS for error handling. It requires Plutus data and execution units.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/UntaggedRedeemer.ts.md#_snippet_0

LANGUAGE: ts
CODE:
```
export declare const _new: (
  data: CML.PlutusData,
  exUnits: CML.ExUnits,
) => Effect.Effect<CML.UntaggedRedeemer, UntaggedRedeemerError>;
```

----------------------------------------

TITLE: Serializing AuthCommitteeHotCert to Canonical CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Serializes an `AuthCommitteeHotCert` instance into its canonical CBOR byte representation. This method is wrapped in an `Effect` for safe error handling, returning an `AuthCommitteeHotCertError` on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuthCommitteeHotCert.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.AuthCommitteeHotCert,
) => Effect.Effect<Uint8Array, AuthCommitteeHotCertError>;
```

----------------------------------------

TITLE: Initializing CML BootstrapWitnessList (Effect) - TypeScript
DESCRIPTION: Static method to create a new instance of CML.BootstrapWitnessList wrapped in an Effect.Effect, handling potential errors with BootstrapWitnessListError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BootstrapWitnessList.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.BootstrapWitnessList,
  BootstrapWitnessListError
>;
```

----------------------------------------

TITLE: Converting RewardAddress to Address (Effect)
DESCRIPTION: Method toAddress of RewardAddress. Converts a CML.RewardAddress instance into a standard CML.Address instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RewardAddress.ts.md#_snippet_10

LANGUAGE: ts
CODE:
```
export declare const toAddress: (
  instance: CML.RewardAddress,
) => Effect.Effect<CML.Address, RewardAddressError>;
```

----------------------------------------

TITLE: Constructing PlutusScript from V3 (TypeScript)
DESCRIPTION: Static method to create a PlutusScript instance from a CML.PlutusV3Script, returning an Effect that may fail with PlutusScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusScript.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromV3: (
  script: CML.PlutusV3Script,
) => Effect.Effect<CML.PlutusScript, PlutusScriptError>;
```

----------------------------------------

TITLE: Creating AddressId from Hex in TypeScript
DESCRIPTION: Static method to create an AddressId instance from a hexadecimal string representation. It returns an Effect, which handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressId.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.AddressId, AddressIdError>;
```

----------------------------------------

TITLE: Adding Element to ProposalProcedureList with Effect (TypeScript)
DESCRIPTION: This method adds a `CML.ProposalProcedure` element to the given `ProposalProcedureList` instance. It returns an `Effect` that resolves to `void` on success or fails with a `ProposalProcedureListError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedureList.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const add: (
  instance: CML.ProposalProcedureList,
  elem: CML.ProposalProcedure,
) => Effect.Effect<void, ProposalProcedureListError>;
```

----------------------------------------

TITLE: Create CML Script from CBOR Hex (TypeScript)
DESCRIPTION: Static method to create a CML Script instance from its CBOR hexadecimal string representation. Returns an Effect that can fail with a ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Script, ScriptError>;
```

----------------------------------------

TITLE: Constructing CIP25LabelMetadata with Effect
DESCRIPTION: Static method to create a new CIP25LabelMetadata instance with a specified version, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25LabelMetadata.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: (
  version: CML.CIP25Version,
) => Effect.Effect<CML.CIP25LabelMetadata, CIP25LabelMetadataError>;
```

----------------------------------------

TITLE: Creating 'ScriptPubkey' NativeScript (Effect) - TypeScript
DESCRIPTION: Constructs a 'ScriptPubkey' NativeScript requiring a signature from the specified public key hash. Returns an Effect that may contain the NativeScript or a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const newScriptPubkey: (
  ed25519KeyHash: CML.Ed25519KeyHash,
) => Effect.Effect<CML.NativeScript, NativeScriptError>;
```

----------------------------------------

TITLE: Getting maxTxExUnits from ProtocolParamUpdate in TypeScript
DESCRIPTION: This method retrieves the maximum transaction execution units from a ProtocolParamUpdate instance. It takes a CML.ProtocolParamUpdate object as input and returns an Effect.Effect that resolves to CML.ExUnits or undefined, or rejects with a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_27

LANGUAGE: typescript
CODE:
```
export declare const maxTxExUnits: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<CML.ExUnits | undefined, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Locking Funds with Inline Datum in Lucid TypeScript
DESCRIPTION: Shows how to construct a transaction to send funds to a script address (`pay.ToContract`) using an inline datum. This makes the datum directly available on the blockchain. Requires a script address, a datum object, and the `lucid-cardano` library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToContract(scriptAddress, { inline: datum }, { lovelace: 10_000_000n })
  .complete();
```

----------------------------------------

TITLE: Set Script Data Hash - TransactionBody - TypeScript
DESCRIPTION: Sets the script data hash for a TransactionBody instance. Takes the instance and the CML.ScriptDataHash as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_36

LANGUAGE: TypeScript
CODE:
```
export declare const setScriptDataHash: (
  instance: CML.TransactionBody,
  scriptDataHash: CML.ScriptDataHash,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: Creating Vote Delegation Certificate (Effect) - TypeScript
DESCRIPTION: Static method of Certificate to create a new vote delegation certificate. Requires stake credential and DRep. Returns an Effect.Effect wrapping the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_18

LANGUAGE: TypeScript
CODE:
```
export declare const newVoteDelegCert: (
  stakeCredential: CML.Credential,
  dRep: CML.DRep,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Serialize Value to Canonical CBOR Bytes (Effect)
DESCRIPTION: Serializes a CML.Value instance into its canonical CBOR byte representation. Returns an Effect that resolves to a Uint8Array or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_21

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.Value,
) => Effect.Effect<Uint8Array, ValueError>;
```

----------------------------------------

TITLE: Serialize ScriptPubkey to CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Provides a method to serialize a ScriptPubkey instance into its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptPubkey.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ScriptPubkey,
) => Effect.Effect<Uint8Array, ScriptPubkeyError>;
```

----------------------------------------

TITLE: Setting Value in PlutusMap (Effect) in TypeScript
DESCRIPTION: Adds or updates a key-value pair in a CML.PlutusMap instance. This operation is wrapped in an Effect to handle potential errors during the modification, returning an Effect that resolves to void upon success or fails with a PlutusMapError. It requires the map instance, the key (CML.PlutusData), and the value (CML.PlutusData).
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_13

LANGUAGE: typescript
CODE:
```
export declare const set: (
  instance: CML.PlutusMap,
  key: CML.PlutusData,
  value: CML.PlutusData,
) => Effect.Effect<void, PlutusMapError>;
```

----------------------------------------

TITLE: Setting Auxiliary Data for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the setAuxiliaryData method of TransactionBuilder. This method sets the auxiliary data for the transaction and returns an Effect indicating completion (void) or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_36

LANGUAGE: TypeScript
CODE:
```
export declare const setAuxiliaryData: (
  instance: CML.TransactionBuilder,
  newAuxData: CML.AuxiliaryData,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Serializing TransactionInput to Canonical CBOR Hex with Effect (Safe)
DESCRIPTION: Serializes the TransactionInput instance into its canonical CBOR hexadecimal string representation, wrapped in an Effect for error handling. Use this for a consistent hex string output.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInput.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.TransactionInput,
) => Effect.Effect<string, TransactionInputError>;
```

----------------------------------------

TITLE: Serve local documentation (pnpm)
DESCRIPTION: Execute this command to start a local development server that hosts the project's documentation, typically accessible at http://localhost:3000/lucid-evolution.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/README.md#_snippet_7

LANGUAGE: bash
CODE:
```
pnpm dev
```

----------------------------------------

TITLE: Setting Plutus V1 Scripts for TransactionWitnessSet in TypeScript
DESCRIPTION: This method sets the list of Plutus V1 scripts for a TransactionWitnessSet instance. It requires a CML.PlutusV1ScriptList.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSet.ts.md#_snippet_22

LANGUAGE: typescript
CODE:
```
export declare const setPlutusV1Scripts: (
  instance: CML.TransactionWitnessSet,
  plutusV1Scripts: CML.PlutusV1ScriptList,
) => Effect.Effect<void, TransactionWitnessSetError>;
```

----------------------------------------

TITLE: Register Stake Address as DRep - Lucid Evolution - TypeScript
DESCRIPTION: This snippet demonstrates how to register a stake address as a Delegated Representative (DRep) on the Cardano blockchain using the `register.DRep` method in Lucid Evolution.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_7

LANGUAGE: TypeScript
CODE:
```
await lucid.newTx()
  .register.DRep(rewardAddress)
  .complete();
```

----------------------------------------

TITLE: Getting Keys from CML.MapU64ToArrI64 Safely (TypeScript)
DESCRIPTION: Retrieves all keys (BigUint64Array) from a MapU64ToArrI64 instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MapU64ToArrI64.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const keys: (
  instance: CML.MapU64ToArrI64,
) => Effect.Effect<BigUint64Array, MapU64ToArrI64Error>;
```

----------------------------------------

TITLE: Install Lucid Evolution with Bun
DESCRIPTION: Use this command to install the main Lucid Evolution package, which includes all other packages, using the Bun runtime and package manager.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/install.mdx#_snippet_3

LANGUAGE: bash
CODE:
```
bun i @lucid-evolution/lucid
```

----------------------------------------

TITLE: Creating AnchorDocHash from Raw Bytes (Safe)
DESCRIPTION: Static method to create an AnchorDocHash instance from a Uint8Array containing the raw bytes. Returns an Effect that can succeed with an AnchorDocHash or fail with an AnchorDocHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AnchorDocHash.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromRawBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.AnchorDocHash, AnchorDocHashError>;
```

----------------------------------------

TITLE: Adding CML MultiAssets (Checked, Effect)
DESCRIPTION: This method performs a checked addition of two CML.MultiAsset instances. It returns an Effect that resolves to the resulting CML.MultiAsset or a MultiAssetError if the operation fails (e.g., due to overflow or invalid inputs).
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const checkedAdd: (
  instance: CML.MultiAsset,
  rhs: CML.MultiAsset,
) => Effect.Effect<CML.MultiAsset, MultiAssetError>;
```

----------------------------------------

TITLE: Defining Constr Data Type in TypeScript
DESCRIPTION: Defines the TypeScript interface for the Plutus Constr data type. It includes a tag, an index (bigint), and an array of fields (Data values).
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export interface Constr<
  T extends bigint = bigint,
  U extends readonly Data[] = readonly Data[],
> {
  readonly _tag: "Constr";
  readonly index: T;
  readonly fields: U;
}
```

----------------------------------------

TITLE: Decoding Credential from CBOR Bytes (TypeScript)
DESCRIPTION: Decodes a byte array representation of a Credential into a Credential object using the fromCBORBytes function. This internal helper function also returns an Effect. The example shows decoding a ScriptHash credential from bytes derived from a hex string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Credential.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
import { Credential, Bytes } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const bytes = Bytes.fromHexOrThrow(
  "8201581cc37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const credentialEffect = Credential.fromCBORBytes(bytes);
const credential = Effect.runSync(credentialEffect);
assert(credential._tag === "ScriptHash");
assert(
  credential.hash ===
    "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: Creating Constr Data Type (Lucid Evolution, TypeScript)
DESCRIPTION: Creates a Plutus Data Constr type (constructor) with a given index and an array of fields. This is used to represent algebraic data types in Plutus. It requires a bigint index and an array of Data elements for the fields.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const mkConstr: <
  const T extends bigint,
  const U extends readonly Data[],
>(
  index: T,
  fields: U,
) => Constr<T, U>;
```

LANGUAGE: typescript
CODE:
```
import { Data } from "@lucid-evolution/experimental";

// Create a constructor for a custom data type (e.g., a "Mint" action with amount)
const mint = Data.mkConstr(0n, [Data.mkInt(5n)]);

// Create a constructor with no fields (e.g., a "Burn" action)
const burn = Data.mkConstr(1n, []);
```

----------------------------------------

TITLE: Constructing TransactionHash from Bech32 (TypeScript)
DESCRIPTION: Static method to create a CML.TransactionHash instance from a Bech32 encoded string. Returns an Effect that can fail with TransactionHashError, providing robust error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionHash.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.TransactionHash, TransactionHashError>;
```

----------------------------------------

TITLE: Getting TransactionOutput Script Reference (TypeScript)
DESCRIPTION: Method scriptRef of TransactionOutput. Returns the script reference (if present) wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_21

LANGUAGE: ts
CODE:
```
export declare const scriptRef: (
  instance: CML.TransactionOutput,
) => Effect.Effect<CML.Script | undefined, TransactionOutputError>;
```

----------------------------------------

TITLE: Add Proposal to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a governance proposal to the transaction builder. Requires the builder instance and the result of a proposal builder. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_10

LANGUAGE: typescript
CODE:
```
export declare const addProposal: (
  instance: CML.TransactionBuilder,
  result: CML.ProposalBuilderResult,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Constructing CostModels from JSON String TypeScript
DESCRIPTION: Static method to construct a CostModels instance from a JSON string. Returns an Effect that may contain a CostModels instance or a CostModelsError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CostModels.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.CostModels, CostModelsError>;
```

----------------------------------------

TITLE: Converting TransactionUnspentOutput to CBOR Bytes (Effect)
DESCRIPTION: Method to serialize a TransactionUnspentOutput instance into its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.TransactionUnspentOutput,
) => Effect.Effect<Uint8Array, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Create PlutusV2Script from Hex (Safe)
DESCRIPTION: Constructs a PlutusV2Script instance from its hexadecimal string representation. This method is wrapped in an Effect, allowing for structured error handling using the PlutusV2ScriptError type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2Script.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.PlutusV2Script, PlutusV2ScriptError>;
```

----------------------------------------

TITLE: Getting Address Payment Credential (Effect)
DESCRIPTION: Retrieves the payment credential of a CML.Address instance using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_19

LANGUAGE: ts
CODE:
```
export declare const paymentCred: (
  instance: CML.Address,
) => Effect.Effect<CML.Credential | undefined, AddressError>;
```

----------------------------------------

TITLE: Convert Block to CBOR Bytes (Effect) - TypeScript
DESCRIPTION: Converts a CML Block instance into its CBOR byte array representation. This operation is wrapped in an Effect, indicating it may involve side effects or handle errors via `BlockError`. It requires a `CML.Block` instance as input and returns a `Uint8Array`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Block.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Block,
) => Effect.Effect<Uint8Array, BlockError>;
```

----------------------------------------

TITLE: Adding Vkey Key Hash to CML RequiredWitnessSet (Effect)
DESCRIPTION: Adds a required verification key hash (Ed25519) to a CML.RequiredWitnessSet instance, wrapped in an Effect. This is typically for standard payment or stake keys.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RequiredWitnessSet.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const addVkeyKeyHash: (
  instance: CML.RequiredWitnessSet,
  hash: CML.Ed25519KeyHash,
) => Effect.Effect<void, RequiredWitnessSetError>;
```

----------------------------------------

TITLE: Setting a Value in MetadatumMap (Safe)
DESCRIPTION: Method to set or update a key-value pair in a MetadatumMap instance, wrapped in an Effect for safe error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MetadatumMap.ts.md#_snippet_8

LANGUAGE: typescript
CODE:
```
export declare const set: (
  instance: CML.MetadatumMap,
  key: CML.TransactionMetadatum,
  value: CML.TransactionMetadatum,
) => Effect.Effect<void, MetadatumMapError>;
```

----------------------------------------

TITLE: Create CML Script from Plutus V3 Script (TypeScript)
DESCRIPTION: Static method to create a CML Script instance from a CML PlutusV3Script. Returns an Effect that can fail with a ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const newPlutusV3: (
  script: CML.PlutusV3Script,
) => Effect.Effect<CML.Script, ScriptError>;
```

----------------------------------------

TITLE: Constructing ScriptHash from Hex (Effect)
DESCRIPTION: Static method to create a ScriptHash instance from a hexadecimal string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptHash.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.ScriptHash, ScriptHashError>;
```

----------------------------------------

TITLE: Constructing Constitution from JSON (Effect)
DESCRIPTION: Static method fromJson of Constitution. Deserializes a Constitution instance from a JSON string representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Constitution.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Constitution, ConstitutionError>;
```

----------------------------------------

TITLE: Constructing TransactionUnspentOutput from CBOR Hex (Effect)
DESCRIPTION: Static method to deserialize a TransactionUnspentOutput from its CBOR hexadecimal string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.TransactionUnspentOutput, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Converting Transaction to JS Value (Effect)
DESCRIPTION: Method to convert a CML.Transaction instance into a standard JavaScript value, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_17

LANGUAGE: ts
CODE:
```
export declare const toJsValue: (
  instance: CML.Transaction,
) => Effect.Effect<any, TransactionError>;
```

----------------------------------------

TITLE: Set Plutus V1 Scripts - ConwayFormatAuxData (TypeScript)
DESCRIPTION: Sets the list of Plutus V1 scripts for a ConwayFormatAuxData instance. This operation is wrapped in an Effect, which may fail with a ConwayFormatAuxDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatAuxData.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const setPlutusV1Scripts: (
  instance: CML.ConwayFormatAuxData,
  plutusV1Scripts: CML.PlutusV1ScriptList,
) => Effect.Effect<void, ConwayFormatAuxDataError>;
```

----------------------------------------

TITLE: Serialize VoteRegDelegCert to CBOR Bytes (Effect)
DESCRIPTION: Provides a method to serialize a VoteRegDelegCert instance into a Uint8Array containing its CBOR representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VoteRegDelegCert.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.VoteRegDelegCert,
) => Effect.Effect<Uint8Array, VoteRegDelegCertError>;
```

----------------------------------------

TITLE: Serializing ConwayFormatTxOut to CBOR Hex in TypeScript
DESCRIPTION: Serializes a ConwayFormatTxOut instance into its CBOR hexadecimal string representation. This method returns an Effect that succeeds with a string or fails with a ConwayFormatTxOutError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_19

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.ConwayFormatTxOut,
) => Effect.Effect<string, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Serializing ConwayFormatTxOut to Canonical CBOR Hex in TypeScript
DESCRIPTION: Serializes a ConwayFormatTxOut instance into its canonical CBOR hexadecimal string representation. This method returns an Effect that succeeds with a string or fails with a ConwayFormatTxOutError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ConwayFormatTxOut,
) => Effect.Effect<string, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Serializing Rational to CBOR Bytes with Effect
DESCRIPTION: This method serializes a Rational instance into its CBOR byte representation. It returns an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Rational.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Rational,
) => Effect.Effect<Uint8Array, RationalError>;
```

----------------------------------------

TITLE: Convert AlonzoFormatTxOut to Canonical CBOR Bytes (Effect)
DESCRIPTION: Converts an instance of CML.AlonzoFormatTxOut into its canonical CBOR byte representation. This operation is wrapped in an Effect, which handles potential errors of type AlonzoFormatTxOutError and returns a Uint8Array on success. Requires a CML.AlonzoFormatTxOut instance as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AlonzoFormatTxOut.ts.md#_snippet_0

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.AlonzoFormatTxOut,
) => Effect.Effect<Uint8Array, AlonzoFormatTxOutError>;
```

----------------------------------------

TITLE: Getting Voting Procedures from TransactionBody (TypeScript)
DESCRIPTION: Retrieves the voting procedures from a TransactionBody instance. This method is wrapped in an Effect for error handling. Returns VotingProcedures or undefined.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_51

LANGUAGE: TypeScript
CODE:
```
export declare const votingProcedures: (
  instance: CML.TransactionBody,
) => Effect.Effect<CML.VotingProcedures | undefined, TransactionBodyError>;
```

----------------------------------------

TITLE: Get Coin Amount from Value (Effect)
DESCRIPTION: Retrieves the coin amount (lovelace) from a CML.Value instance. Returns an Effect that resolves to a bigint or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_16

LANGUAGE: ts
CODE:
```
export declare const coin: (
  instance: CML.Value,
) => Effect.Effect<bigint, ValueError>;
```

----------------------------------------

TITLE: Constructing Redeemers from CBOR Hex (Safe)
DESCRIPTION: Static method to create a Redeemers instance from a CBOR hex string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Redeemers, RedeemersError>;
```

----------------------------------------

TITLE: Convert Redeemers to JavaScript Value - TypeScript
DESCRIPTION: Converts the CML.Redeemers instance into a standard JavaScript value representation, wrapped in an Effect. The exact structure depends on the Redeemers content.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_20

LANGUAGE: TypeScript
CODE:
```
export declare const toJsValue: (
  instance: CML.Redeemers,
) => Effect.Effect<any, RedeemersError>;
```

----------------------------------------

TITLE: Getting network ID from EnterpriseAddress (Effect)
DESCRIPTION: Method networkId of EnterpriseAddress. Retrieves the network ID from an EnterpriseAddress instance, wrapped in an Effect for potential error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/EnterpriseAddress.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const networkId: (
  instance: CML.EnterpriseAddress,
) => Effect.Effect<number, EnterpriseAddressError>;
```

----------------------------------------

TITLE: Getting Auxiliary Data from CML Transaction (Safe) - TypeScript
DESCRIPTION: Retrieves the auxiliary data associated with a CML Transaction instance. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const auxiliaryData: (
  instance: CML.Transaction,
) => Effect.Effect<CML.AuxiliaryData | undefined, TransactionError>;
```

----------------------------------------

TITLE: Constructing DatumHash from Bech32 (TypeScript)
DESCRIPTION: Static method fromBech32 of DatumHash. Creates a DatumHash instance from a Bech32 encoded string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DatumHash.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.DatumHash, DatumHashError>;
```

----------------------------------------

TITLE: Encode JSON String to Metadatum (TypeScript Effect Wrapper)
DESCRIPTION: Provides a safe wrapper around the core encoding logic using the Effect library. It takes a JSON string and a CML Metadata schema, returning an Effect that resolves to `CML.TransactionMetadatum` on success or `EncodeJsonStrToMetadatumError` on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/encode_json_str_to_metadatum.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const encodeJsonStrToMetadatum: (
  json: string,
  schema: CML.MetadataJsonSchema,
) => Effect.Effect<CML.TransactionMetadatum, EncodeJsonStrToMetadatumError>;
```

----------------------------------------

TITLE: Check if Value has Multiassets (Effect)
DESCRIPTION: Checks if a CML.Value instance contains multiassets. Returns an Effect that resolves to a boolean indicating presence or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_18

LANGUAGE: ts
CODE:
```
export declare const hasMultiassets: (
  instance: CML.Value,
) => Effect.Effect<boolean, ValueError>;
```

----------------------------------------

TITLE: Convert ScriptPubkey to JS Value with Effect (TypeScript)
DESCRIPTION: Provides a method to convert a ScriptPubkey instance into a standard JavaScript value, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptPubkey.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toJsValue: (
  instance: CML.ScriptPubkey,
) => Effect.Effect<any, ScriptPubkeyError>;
```

----------------------------------------

TITLE: Create BaseAddress from bytes (TypeScript)
DESCRIPTION: Creates a BaseAddress instance from a Uint8Array representing the address bytes. Returns an Effect that resolves to a BaseAddress or an error related to KeyHash or ScriptHash creation. Requires the Effect library for handling asynchronous operations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/BaseAddress.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBytes: (
  bytes: Uint8Array,
) => Effect.Effect<
  BaseAddress,
  [
    | YieldWrap<Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>>
    | YieldWrap<
        Effect.Effect<ScriptHash.ScriptHash, ScriptHash.ScriptHashError, never>
      >,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>
            >
          | YieldWrap<
              Effect.Effect<
                ScriptHash.ScriptHash,
                ScriptHash.ScriptHashError,
                never
              >
            >,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer E, infer _R>>]
      ? E
      : never,
  [
    | YieldWrap<Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>>
    | YieldWrap<
        Effect.Effect<ScriptHash.ScriptHash, ScriptHash.ScriptHashError, never>
      >,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>
            >
          | YieldWrap<
              Effect.Effect<
                ScriptHash.ScriptHash,
                ScriptHash.ScriptHashError,
                never
              >
            >,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer _E, infer R>>]
      ? R
      : never
>;
```

LANGUAGE: TypeScript
CODE:
```
import { BaseAddress, Bytes } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

// Sample address bytes
const bytes = Bytes.fromHexOrThrow(
  "100607f9006603f3dd1cf8fc033cfb0718064e013bfdfb84fc5105d1006f1603021707060342fe0505000107fbd206d2aa000141fb0602079b",
);
const addressEffect = BaseAddress.fromBytes(bytes);
const address = Effect.runSync(addressEffect);
assert(address._tag === "BaseAddress");
```

----------------------------------------

TITLE: Constructing RewardAddress with network and payment (Effect)
DESCRIPTION: Static method _new of RewardAddress. Creates a new RewardAddress instance using the network ID and payment credential, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RewardAddress.ts.md#_snippet_0

LANGUAGE: ts
CODE:
```
export declare const _new: (
  network: number,
  payment: CML.Credential,
) => Effect.Effect<CML.RewardAddress, RewardAddressError>;
```

----------------------------------------

TITLE: Building Vote (Effect)
DESCRIPTION: Method to finalize the VoteBuilder instance and produce the resulting vote structure, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VoteBuilder.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const build: (
  instance: CML.VoteBuilder,
) => Effect.Effect<CML.VoteBuilderResult, VoteBuilderError>;
```

----------------------------------------

TITLE: Minting with Parameterized Scripts (Lucid, TypeScript)
DESCRIPTION: This snippet illustrates how to use parameterized Plutus scripts for minting. It applies specific parameters to a pre-compiled script using applyParamsToScript, defines the resulting script as the minting policy, derives the policy ID, and constructs a transaction to mint assets using this parameterized policy.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_4

LANGUAGE: TypeScript
CODE:
```
const scriptWithParams = applyParamsToScript(
  yourCompiledScript,
  [param1, param2, ...]
);

const mintingPolicy: MintingPolicy = {
  type: "PlutusV3",
  script: scriptWithParams
};

const policyId = mintingPolicyToId(mintingPolicy);

const tx = await lucid
  .newTx()
  .mintAssets({
    [policyId + fromText("MyToken")]: 1n,
  }, redeemer)
  .attach.MintingPolicy(mintingPolicy)
  .complete();
```

----------------------------------------

TITLE: Transaction Operations for Validator Types in Lucid TypeScript
DESCRIPTION: Lists the transaction builder methods corresponding to the actions validated by different validator types, such as `collectFrom` for spending, `mintAssets` for minting, and various methods for stake and governance operations. Requires the relevant UTxOs, assets, addresses, or amounts, and redeemers where applicable.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_8

LANGUAGE: typescript
CODE:
```
.collectFrom(utxos, redeemer)           // Spending UTxOs
.mintAssets(assets, redeemer)           // Minting tokens
.delegateTo(stakeAddress, poolId, redeemer) // Stake delegation
.deRegisterStake(stakeAddress, redeemer)    // Stake deregistration
.withdraw(stakeAddress, rewardAmount, redeemer) // Reward withdrawal
```

----------------------------------------

TITLE: Set Mint - TransactionBody - TypeScript
DESCRIPTION: Sets the mint field for a TransactionBody instance. Takes the instance and the CML.Mint object as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_31

LANGUAGE: TypeScript
CODE:
```
export declare const setMint: (
  instance: CML.TransactionBody,
  mint: CML.Mint,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: Get PlutusData Kind - TypeScript
DESCRIPTION: Retrieves the kind (type) of a PlutusData instance. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_23

LANGUAGE: typescript
CODE:
```
export declare const kind: (
  instance: CML.PlutusData,
) => Effect.Effect<CML.PlutusDataKind, PlutusDataError>;
```

----------------------------------------

TITLE: Serializing to CBOR Bytes (Safe)
DESCRIPTION: Serializes a ScriptInvalidHereafter instance to its CBOR byte representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptInvalidHereafter.ts.md#_snippet_13

LANGUAGE: ts
CODE:
```
export declare const toCborBytes: (
  instance: CML.ScriptInvalidHereafter,
) => Effect.Effect<Uint8Array, ScriptInvalidHereafterError>;
```

----------------------------------------

TITLE: Hashing Plutus Data with Effect (TypeScript)
DESCRIPTION: Provides a safe wrapper around the CML hash_plutus_data function. It takes `CML.PlutusData` as input and returns an `Effect` that resolves to a `CML.DatumHash` on success or a `HashPlutusDataError` on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/hash_plutus_data.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const hashPlutusData: (
  plutusData: CML.PlutusData,
) => Effect.Effect<CML.DatumHash, HashPlutusDataError>;
```

----------------------------------------

TITLE: Set Communication Data on Builder (Effect) - TypeScript
DESCRIPTION: Method to set communication data (CML.PlutusData) for the transaction output. It returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputBuilder.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const withCommunicationData: (
  instance: CML.TransactionOutputBuilder,
  datum: CML.PlutusData,
) => Effect.Effect<CML.TransactionOutputBuilder, TransactionOutputBuilderError>;
```

----------------------------------------

TITLE: Evaluating Script Transactions in Lucid Emulator
DESCRIPTION: Demonstrates how to build a transaction that spends from a script address and then use the emulator's evaluateTx function to determine the execution units consumed by the transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_7

LANGUAGE: typescript
CODE:
```
// Create a transaction that spends from a script address
const tx = await lucid
  .newTx()
  .collectFrom([scriptUtxo], redeemer)
  .attach.SpendingValidator(validator)
  .complete();

// Evaluate transaction to get execution units
const txEval = await emulator.evaluateTx(
  tx.toCBOR(),
  [scriptUtxo]
);
console.log("Tx Evaluation:", txEval);
```

----------------------------------------

TITLE: Setting Script Reference for ConwayFormatTxOut in TypeScript
DESCRIPTION: Sets the script reference for a ConwayFormatTxOut instance. This method returns an Effect that completes successfully (void) or fails with a ConwayFormatTxOutError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const setScriptReference: (
  instance: CML.ConwayFormatTxOut,
  scriptReference: CML.Script,
) => Effect.Effect<void, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Parsing StakeVoteDelegCert from CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Deserializes a StakeVoteDelegCert instance from a Uint8Array containing its CBOR representation. This operation is wrapped in an Effect, allowing for structured error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeVoteDelegCert.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.StakeVoteDelegCert, StakeVoteDelegCertError>;
```

----------------------------------------

TITLE: Serializing NativeScript to Canonical CBOR Bytes - TypeScript
DESCRIPTION: Serializes a NativeScript instance into its canonical CBOR byte representation. Returns an Effect that resolves to the Uint8Array of bytes or fails with a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_29

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.NativeScript,
) => Effect.Effect<Uint8Array, NativeScriptError>;
```

----------------------------------------

TITLE: Construct PlutusScriptWitness from PlutusScript - TypeScript
DESCRIPTION: Creates a new PlutusScriptWitness instance from a CML PlutusScript. This function is wrapped in an Effect, enabling robust error management via the PlutusScriptWitnessError. Depends on CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusScriptWitness.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const newScript: (
  script: CML.PlutusScript,
) => Effect.Effect<CML.PlutusScriptWitness, PlutusScriptWitnessError>;
```

----------------------------------------

TITLE: Creating PlutusData from Map (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object from a CML.PlutusMap object. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const newMap: (
  map: CML.PlutusMap,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Getting TransactionOutput Address (TypeScript)
DESCRIPTION: Method address of TransactionOutput. Returns the address wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_13

LANGUAGE: ts
CODE:
```
export declare const address: (
  instance: CML.TransactionOutput,
) => Effect.Effect<CML.Address, TransactionOutputError>;
```

----------------------------------------

TITLE: Serializing ConwayFormatTxOut to CBOR Bytes in TypeScript
DESCRIPTION: Serializes a ConwayFormatTxOut instance into its CBOR byte representation. This method returns an Effect that succeeds with a Uint8Array or fails with a ConwayFormatTxOutError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_18

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ConwayFormatTxOut,
) => Effect.Effect<Uint8Array, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Serialize PlutusData to Canonical CBOR Bytes - TypeScript
DESCRIPTION: Serializes a PlutusData instance into its canonical CBOR byte representation. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_24

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.PlutusData,
) => Effect.Effect<Uint8Array, PlutusDataError>;
```

----------------------------------------

TITLE: Query Reward Address - Lucid TypeScript
DESCRIPTION: Queries and returns the reward address (stake address) associated with the currently selected wallet in Lucid. This address is needed for staking operations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
const rewardAddress = await lucid.wallet().rewardAddress();
```

----------------------------------------

TITLE: Constructing Address from JSON (Safe)
DESCRIPTION: Creates an Address instance from a JSON string representation. Returns an Effect that resolves to the Address or an AddressError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Address, AddressError>;
```

----------------------------------------

TITLE: Initializing PlutusV2ScriptList (Effect) - TypeScript
DESCRIPTION: Static method _new of PlutusV2ScriptList. Creates a new PlutusV2ScriptList instance wrapped in an Effect, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2ScriptList.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.PlutusV2ScriptList,
  PlutusV2ScriptListError
>;
```

----------------------------------------

TITLE: Getting TransactionOutput Amount (TypeScript)
DESCRIPTION: Method amount of TransactionOutput. Returns the value amount wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_14

LANGUAGE: ts
CODE:
```
export declare const amount: (
  instance: CML.TransactionOutput,
) => Effect.Effect<CML.Value, TransactionOutputError>;
```

----------------------------------------

TITLE: Converting Cardano Address to Bytes (TypeScript)
DESCRIPTION: Converts a typed Address structure into its byte representation. Takes an Address object as input. Returns a Uint8Array containing the address bytes.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Address.ts.md#_snippet_4

LANGUAGE: ts
CODE:
```
import { Address } from "@lucid-evolution/experimental";
import { Effect, pipe } from "effect";
import assert from "assert";

const addressEffect = pipe(
  Address.fromBech32(
    "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
  ),
  Effect.map(Address.toBytes),
);

const bytes = Effect.runSync(addressEffect);
assert(bytes instanceof Uint8Array);
assert(bytes.length > 0);
```

----------------------------------------

TITLE: Overriding Wallet UTXOs for Chaining in Lucid
DESCRIPTION: Shows how to update the wallet's internal UTXO set using the `.overrideUTxOs()` method with the `newWalletInputs` returned by the `.chain()` method. This is necessary to ensure subsequent chained transactions use the correct, unspent UTXOs.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/uplc/CHANGELOG.md#_snippet_1

LANGUAGE: JavaScript
CODE:
```
user.overrideUTxOs(newWalletInputs);
```

----------------------------------------

TITLE: Using UndefinedOr Schema for Optional Values (TypeScript)
DESCRIPTION: Provides an example of defining an optional schema using `TSchema.UndefinedOr`. It demonstrates encoding and decoding both a defined value and `undefined`, showing how they map to Plutus Data constructors (index 0 for Just, index 1 for Nothing). It also includes CBOR encoding/decoding examples. Requires `@lucid-evolution/experimental` and `assert`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_16

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const MaybeDeadline = TSchema.UndefinedOr(TSchema.Integer);
type MaybeDeadlineType = typeof MaybeDeadline.Type; // bigint | undefined

const just = Data.encodeDataOrThrow(1000n, MaybeDeadline);
assert(just.index === 0n);
assert(just.fields.length === 1);
assert(Data.isEqual(just.fields[0], Data.mkInt(1000n)));

const nothing = Data.encodeDataOrThrow(undefined, MaybeDeadline);
assert(nothing.index === 1n);
assert(nothing.fields.length === 0);

const justDecoded = Data.decodeDataOrThrow(just, MaybeDeadline);
assert(justDecoded === 1000n);

const nothingDecoded = Data.decodeDataOrThrow(nothing, MaybeDeadline);
assert(nothingDecoded === undefined);

// CBOR encoding and decoding
const justCbor = Data.encodeCBOROrThrow(1000n, MaybeDeadline);
assert(justCbor === "d8799f1903e8ff");

const nothingCbor = Data.encodeCBOROrThrow(undefined, MaybeDeadline);
assert(nothingCbor === "d87a80");

const justFromCBOR = Data.decodeCBOROrThrow(justCbor, MaybeDeadline);
assert(justFromCBOR === 1000n);

const nothingFromCBOR = Data.decodeCBOROrThrow(nothingCbor, MaybeDeadline);
assert(nothingFromCBOR === undefined);
```

----------------------------------------

TITLE: Getting TransactionOutput Datum (TypeScript)
DESCRIPTION: Method datum of TransactionOutput. Returns the datum option (if present) wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_17

LANGUAGE: ts
CODE:
```
export declare const datum: (
  instance: CML.TransactionOutput,
) => Effect.Effect<CML.DatumOption | undefined, TransactionOutputError>;
```

----------------------------------------

TITLE: Creating Redeem AddressContent (TypeScript)
DESCRIPTION: Creates a redeem-style AddressContent instance from a public key and protocol magic. Returns an Effect that may fail with AddressContentError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressContent.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const newRedeem: (
  pubkey: CML.PublicKey,
  protocolMagic: CML.ProtocolMagic,
) => Effect.Effect<CML.AddressContent, AddressContentError>;
```

----------------------------------------

TITLE: Constructing SpendingData from CBOR Hex in TypeScript
DESCRIPTION: Static method `fromCborHex` of `SpendingData`. Parses a hexadecimal string containing CBOR into a `CML.SpendingData` instance, wrapped in an `Effect.Effect` for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SpendingData.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.SpendingData, SpendingDataError>;
```

----------------------------------------

TITLE: Convert ProtocolParamUpdate to Canonical CBOR Bytes (TypeScript)
DESCRIPTION: Converts a ProtocolParamUpdate instance into its canonical CBOR byte representation. Returns an Effect yielding a Uint8Array or a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_51

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<Uint8Array, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Add Change If Needed to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a change output to the transaction builder if necessary. Takes the builder instance, the change address, and a flag to include execution units. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_5

LANGUAGE: typescript
CODE:
```
export declare const addChangeIfNeeded: (
  instance: CML.TransactionBuilder,
  address: CML.Address,
  includeExunits: boolean,
) => Effect.Effect<boolean, TransactionBuilderError>;
```

----------------------------------------

TITLE: Creating BlockHeaderHash from Hex (Safe) - TypeScript
DESCRIPTION: Creates a BlockHeaderHash instance from a hexadecimal string. This function returns an Effect, enabling robust error management with the BlockHeaderHashError type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockHeaderHash.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.BlockHeaderHash, BlockHeaderHashError>;
```

----------------------------------------

TITLE: Serializing RedeemerVal to Canonical CBOR Hex with Effect (TypeScript)
DESCRIPTION: Serializes a RedeemerVal instance into its canonical CBOR hexadecimal string representation. This method uses the Effect wrapper to manage potential errors during serialization or hex encoding.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_13

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.RedeemerVal,
) => Effect.Effect<string, RedeemerValError>;
```

----------------------------------------

TITLE: Converting RedeemerKey to Canonical CBOR Bytes with Effect
DESCRIPTION: This method serializes a RedeemerKey instance into its canonical CBOR byte representation. It returns an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerKey.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.RedeemerKey,
) => Effect.Effect<Uint8Array, RedeemerKeyError>;
```

----------------------------------------

TITLE: Serializing ResignCommitteeColdCert to Canonical CBOR Bytes with CML TypeScript
DESCRIPTION: Method to serialize a ResignCommitteeColdCert instance into its canonical CBOR byte representation. It takes the instance as input and returns an Effect wrapped result, which may contain a Uint8Array of the CBOR data or a ResignCommitteeColdCertError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ResignCommitteeColdCert.ts.md#_snippet_12

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.ResignCommitteeColdCert,
) => Effect.Effect<Uint8Array, ResignCommitteeColdCertError>;
```

----------------------------------------

TITLE: Serializing StakeVoteDelegCert to Canonical CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Serializes a StakeVoteDelegCert instance into its canonical CBOR byte representation. This method is wrapped in an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeVoteDelegCert.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.StakeVoteDelegCert,
) => Effect.Effect<Uint8Array, StakeVoteDelegCertError>;
```

----------------------------------------

TITLE: Get PlutusData as ConstrPlutusData - TypeScript
DESCRIPTION: Attempts to cast a PlutusData instance to a ConstrPlutusData. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_18

LANGUAGE: typescript
CODE:
```
export declare const asConstrPlutusData: (
  instance: CML.PlutusData,
) => Effect.Effect<CML.ConstrPlutusData | undefined, PlutusDataError>;
```

----------------------------------------

TITLE: Creating PoolRegistration from CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Deserializes a PoolRegistration instance from CBOR bytes. This static method returns an Effect that handles potential errors during deserialization.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolRegistration.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.PoolRegistration, PoolRegistrationError>;
```

----------------------------------------

TITLE: Check if Value is Zero (Effect)
DESCRIPTION: Checks if a CML.Value instance represents a zero value (no coin and no multiassets). Returns an Effect that resolves to a boolean or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_19

LANGUAGE: ts
CODE:
```
export declare const isZero: (
  instance: CML.Value,
) => Effect.Effect<boolean, ValueError>;
```

----------------------------------------

TITLE: Create PlutusV2Script from JSON (Safe)
DESCRIPTION: Constructs a PlutusV2Script instance from its JSON string representation. This method is wrapped in an Effect, allowing for structured error handling using the PlutusV2ScriptError type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2Script.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.PlutusV2Script, PlutusV2ScriptError>;
```

----------------------------------------

TITLE: Delegate Voting Power with Always No Confidence Strategy - Lucid Evolution - TypeScript
DESCRIPTION: This snippet shows how to delegate voting power using the predefined 'Always No Confidence' strategy. Instead of specifying a DRep ID, a special object `{ __typename: "AlwaysNoConfidence" }` is passed to the `VoteToDRep` method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_5

LANGUAGE: TypeScript
CODE:
```
await lucid
  .newTx()
  .delegate.VoteToDRep(rewardAddress, {
    __typename: "AlwaysNoConfidence",
  })
  .complete();
```

----------------------------------------

TITLE: Constructing CML RedeemerKeyList (Safe) - TypeScript
DESCRIPTION: Static method to create a new CML.RedeemerKeyList instance wrapped in an Effect, handling potential RedeemerKeyListError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerKeyList.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.RedeemerKeyList,
  RedeemerKeyListError
>;
```

----------------------------------------

TITLE: Selecting UTXOs for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the selectUtxos method of TransactionBuilder. This method performs UTXO selection using a specified strategy and returns an Effect indicating completion (void) or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_35

LANGUAGE: TypeScript
CODE:
```
export declare const selectUtxos: (
  instance: CML.TransactionBuilder,
  strategy: CML.CoinSelectionStrategyCIP2,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Converting TransactionOutput to JS Value (TypeScript)
DESCRIPTION: Method toJsValue of TransactionOutput. Converts the instance to a JavaScript value, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_27

LANGUAGE: ts
CODE:
```
export declare const toJsValue: (
  instance: CML.TransactionOutput,
) => Effect.Effect<any, TransactionOutputError>;
```

----------------------------------------

TITLE: Set Collateral Return - TransactionBody - TypeScript
DESCRIPTION: Sets the collateral return output for a TransactionBody instance. Takes the instance and the output as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_28

LANGUAGE: TypeScript
CODE:
```
export declare const setCollateralReturn: (
  instance: CML.TransactionBody,
  collateralReturn: CML.TransactionOutput,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: Serialize SpendingData to CBOR Bytes (Effect)
DESCRIPTION: Provides a safe, Effect-wrapped function to serialize a CML.SpendingData instance to CBOR bytes. This is useful for encoding the data for on-chain interactions within an Effect workflow. Returns Effect<Uint8Array, SpendingDataError>.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SpendingData.ts.md#_snippet_16

LANGUAGE: ts
CODE:
```
export declare const toCborBytes: (
  instance: CML.SpendingData,
) => Effect.Effect<Uint8Array, SpendingDataError>;
```

----------------------------------------

TITLE: Minting Assets with Plutus Script (Lucid, TypeScript)
DESCRIPTION: This code shows how to use a Plutus V3 script as a minting policy in Lucid. It defines the policy, derives its ID, creates a redeemer, and constructs a transaction to mint a specific asset and send it to an address, attaching the Plutus minting policy. A redeemer is required for Plutus scripts.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_1

LANGUAGE: TypeScript
CODE:
```
const mintingPolicy: MintingPolicy = {
  type: "PlutusV3",
  script: "59099a590997010000...", // CBOR hex of compiled Plutus script
};

const policyId = mintingPolicyToId(mintingPolicy);
const redeemer = Data.to(new Constr(0, [fromText("Some redeemer data")]));

const tx = await lucid
  .newTx()
  .mintAssets(
    {
      [policyId + fromText("MyToken")]: 1n,
    },
    redeemer
  )
  .pay.ToAddress(address, { [policyId + fromText("MyToken")]: 1n })
  .attach.MintingPolicy(mintingPolicy)
  .complete();
```

----------------------------------------

TITLE: Creating PlutusData from Bytes (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object representing bytes from a Uint8Array. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const newBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Constructing TransactionUnspentOutput from CBOR Bytes (Effect)
DESCRIPTION: Static method to deserialize a TransactionUnspentOutput from its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.TransactionUnspentOutput, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Serializing PlutusMap to Canonical CBOR Hex (Effect) in TypeScript
DESCRIPTION: Serializes a CML.PlutusMap instance into its canonical CBOR hexadecimal string representation. This method is wrapped in an Effect to handle potential serialization errors, returning an Effect that resolves to a string containing the canonical CBOR hex or fails with a PlutusMapError. It requires the map instance.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.PlutusMap,
) => Effect.Effect<string, PlutusMapError>;
```

----------------------------------------

TITLE: Example Usage of BaseAddress.toBytes (TypeScript)
DESCRIPTION: Demonstrates how to create a BaseAddress from payment and stake key hashes and then convert it to a byte array using the toBytes function, asserting the output type and length.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/BaseAddress.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
import {
  BaseAddress,
  Credential,
  KeyHash,
} from "@lucid-evolution/experimental";
import assert from "assert";

// Create payment and stake credentials
const paymentKeyHash = KeyHash.makeOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const stakeKeyHash = KeyHash.makeOrThrow(
  "530245ff0704032c031302cf01fb06010521a7fd024404010004f814",
);

// Create base address
const address = BaseAddress.makeOrThrow(0, paymentKeyHash, stakeKeyHash);
const bytes = BaseAddress.toBytes(address);
assert(bytes instanceof Uint8Array);
assert(bytes.length === 57);
```

----------------------------------------

TITLE: Serializing ExUnits to CBOR Bytes with Effect (Safe)
DESCRIPTION: Method `toCborBytes` of ExUnits. Serializes the ExUnits instance to CBOR bytes (Uint8Array), wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ExUnits,
) => Effect.Effect<Uint8Array, ExUnitsError>;
```

----------------------------------------

TITLE: Serializing StakeDeregistration to CBOR Bytes (Safe)
DESCRIPTION: Serializes a StakeDeregistration instance into CBOR bytes. This function returns an Effect that can fail with a StakeDeregistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeDeregistration.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.StakeDeregistration,
) => Effect.Effect<Uint8Array, StakeDeregistrationError>;
```

----------------------------------------

TITLE: Creating CIP25Metadata from CML Metadata (Effect)
DESCRIPTION: Extracts and creates a CIP25Metadata instance from a general CML Metadata object, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25Metadata.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromMetadata: (
  metadata: CML.Metadata,
) => Effect.Effect<CML.CIP25Metadata, CIP25MetadataError>;
```

----------------------------------------

TITLE: Create ScriptHash From CBOR Hex TypeScript
DESCRIPTION: Constructs a ScriptHash instance by decoding a CBOR hexadecimal string. Returns an Effect that may contain a ScriptHash or various errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/ScriptHash.ts.md#_snippet_6

LANGUAGE: typescript
CODE:
```
export declare const fromCBOR: SerdeImpl.FromCBOR<
  ScriptHash,
  CBOR.CBORError | ScriptHashError | Bytes.BytesError
>;
```

LANGUAGE: typescript
CODE:
```
import { ScriptHash } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const cborHex = "581cc37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f";
const scriptHashEffect = ScriptHash.fromCBOR(cborHex);
const scriptHash = Effect.runSync(scriptHashEffect);
assert(scriptHash._tag === "ScriptHash");
assert(
  scriptHash.hash ===
    "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: Getting AddressContent ID (TypeScript)
DESCRIPTION: Retrieves the ID of an AddressContent instance, wrapped in an Effect for error handling. Requires an AddressContent instance. Returns an Effect that resolves to CML.AddressId or an AddressContentError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressContent.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const addressId: (
  instance: CML.AddressContent,
) => Effect.Effect<CML.AddressId, AddressContentError>;
```

----------------------------------------

TITLE: Serialize Value to CBOR Hex (Effect)
DESCRIPTION: Serializes a CML.Value instance into its non-canonical CBOR hexadecimal string representation. Returns an Effect that resolves to a string or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_24

LANGUAGE: ts
CODE:
```
export declare const toCborHex: (
  instance: CML.Value,
) => Effect.Effect<string, ValueError>;
```

----------------------------------------

TITLE: Creating AddressId from Bech32 in TypeScript
DESCRIPTION: Static method to create an AddressId instance from a Bech32 encoded string. It returns an Effect, which handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressId.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.AddressId, AddressIdError>;
```

----------------------------------------

TITLE: Parse StakeRegistration From JSON CML TypeScript
DESCRIPTION: Static method to parse a StakeRegistration instance from a JSON string. Returns an Effect that may fail with a StakeRegistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeRegistration.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.StakeRegistration, StakeRegistrationError>;
```

----------------------------------------

TITLE: Constructing BlockBodyHash from Bech32 (TypeScript)
DESCRIPTION: Static method fromBech32 of BlockBodyHash. Creates a BlockBodyHash instance from a Bech32 encoded string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockBodyHash.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.BlockBodyHash, BlockBodyHashError>;
```

----------------------------------------

TITLE: Setting Validity Start Interval for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the setValidityStartInterval method of TransactionBuilder. This method sets the validity start interval for the transaction and returns an Effect indicating completion (void) or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_42

LANGUAGE: TypeScript
CODE:
```
export declare const setValidityStartInterval: (
  instance: CML.TransactionBuilder,
  validityStartInterval: bigint,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Adding TransactionInput (Safe) - TypeScript
DESCRIPTION: Adds a CML.TransactionInput element to a TransactionInputList instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInputList.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const add: (
  instance: CML.TransactionInputList,
  elem: CML.TransactionInput,
) => Effect.Effect<void, TransactionInputListError>;
```

----------------------------------------

TITLE: Getting Length of Ed25519KeyHashList (Safe)
DESCRIPTION: Method len of Ed25519KeyHashList. Gets the number of elements in the list, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519KeyHashList.ts.md#_snippet_6

LANGUAGE: ts
CODE:
```
export declare const len: (
  instance: CML.Ed25519KeyHashList,
) => Effect.Effect<number, Ed25519KeyHashListError>;
```

----------------------------------------

TITLE: Getting Length of CML.IntList (Effect)
DESCRIPTION: Returns the number of elements in a CML.IntList instance, wrapped in an Effect for safe error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/IntList.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const len: (
  instance: CML.IntList,
) => Effect.Effect<number, IntListError>;
```

----------------------------------------

TITLE: Creating ByteArray Data Type (Lucid Evolution, TypeScript)
DESCRIPTION: Creates a Plutus Data ByteArray type from a hexadecimal string. This function is used to represent byte sequences within the Plutus Data structure. It takes a hex string as input and returns a ByteArray object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const mkByte: <const T extends string>(
  bytearray: T,
) => ByteArray<T>;
```

LANGUAGE: typescript
CODE:
```
import { Data } from "@lucid-evolution/experimental";

const myByteArray = Data.mkByte("deadbeef");
```

----------------------------------------

TITLE: Getting Address Network ID (Effect)
DESCRIPTION: Retrieves the network ID of a CML.Address instance using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_18

LANGUAGE: ts
CODE:
```
export declare const networkId: (
  instance: CML.Address,
) => Effect.Effect<number, AddressError>;
```

----------------------------------------

TITLE: Converting TransactionWitnessSet to CBOR Hex (TypeScript)
DESCRIPTION: Converts a TransactionWitnessSet instance into its CBOR hexadecimal string representation using an Effect-wrapped function.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSet.ts.md#_snippet_30

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.TransactionWitnessSet,
) => Effect.Effect<string, TransactionWitnessSetError>;
```

----------------------------------------

TITLE: Serializing BlockBodyHash to Bech32 (TypeScript)
DESCRIPTION: Method toBech32 of BlockBodyHash. Serializes a BlockBodyHash instance to a Bech32 encoded string with a given prefix, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockBodyHash.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const toBech32: (
  instance: CML.BlockBodyHash,
  prefix: string,
) => Effect.Effect<string, BlockBodyHashError>;
```

----------------------------------------

TITLE: Convert ProtocolParamUpdate to CBOR Hex (TypeScript)
DESCRIPTION: Converts a ProtocolParamUpdate instance into its CBOR hexadecimal string representation. Returns an Effect yielding a string or a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_54

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<string, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Converting KESSignature to JSON String (Effect)
DESCRIPTION: Method to serialize the KESSignature instance into a JSON string, wrapped in an Effect for error handling. Provides a standard JSON representation.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/KESSignature.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.KESSignature,
) => Effect.Effect<string, KESSignatureError>;
```

----------------------------------------

TITLE: Converting ScriptDataHash to Raw Bytes (TypeScript)
DESCRIPTION: Method toRawBytes of ScriptDataHash. Converts a ScriptDataHash instance to its raw byte representation as a Uint8Array, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptDataHash.ts.md#_snippet_10

LANGUAGE: typescript
CODE:
```
export declare const toRawBytes: (
  instance: CML.ScriptDataHash,
) => Effect.Effect<Uint8Array, ScriptDataHashError>;
```

----------------------------------------

TITLE: Serialize Redeemers to CBOR Hex - TypeScript
DESCRIPTION: Serializes the CML.Redeemers instance into its CBOR hexadecimal string representation, wrapped in an Effect. Returns a string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_18

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.Redeemers,
) => Effect.Effect<string, RedeemersError>;
```

----------------------------------------

TITLE: Creating AddressContent from CBOR Hex (TypeScript)
DESCRIPTION: Deserializes an AddressContent instance from its CBOR hexadecimal string representation. Returns an Effect that may fail with AddressContentError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressContent.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.AddressContent, AddressContentError>;
```

----------------------------------------

TITLE: Serialize BootstrapWitness to CBOR Bytes in TypeScript
DESCRIPTION: This method serializes a BootstrapWitness instance into its CBOR byte representation, wrapped in an Effect. It takes a CML.BootstrapWitness instance and returns an Effect containing a Uint8Array or a BootstrapWitnessError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BootstrapWitness.ts.md#_snippet_17

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.BootstrapWitness,
) => Effect.Effect<Uint8Array, BootstrapWitnessError>;
```

----------------------------------------

TITLE: Constructing CML Header from CBOR Bytes with Effect
DESCRIPTION: Deserializes a CML Header from a Uint8Array containing its CBOR representation. The operation is wrapped in an Effect for robust error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Header.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.Header, HeaderError>;
```

----------------------------------------

TITLE: Convert AssetName to JSON (Effect)
DESCRIPTION: Converts an instance of CML.AssetName into its JSON string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_20

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.AssetName,
) => Effect.Effect<string, AssetNameError>;
```

----------------------------------------

TITLE: Serialize ResignCommitteeColdCert to CBOR Hex (Effect)
DESCRIPTION: Method toCborHex of ResignCommitteeColdCert. Converts an instance of CML.ResignCommitteeColdCert into its CBOR hexadecimal representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ResignCommitteeColdCert.ts.md#_snippet_15

LANGUAGE: ts
CODE:
```
export declare const toCborHex: (
  instance: CML.ResignCommitteeColdCert,
) => Effect.Effect<string, ResignCommitteeColdCertError>;
```

----------------------------------------

TITLE: Converting CML.Url to CBOR Bytes (Effect)
DESCRIPTION: Method to serialize a CML.Url instance into CBOR bytes (Uint8Array). Returns an Effect that represents a computation that may succeed with the bytes or fail with a UrlError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Url.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Url,
) => Effect.Effect<Uint8Array, UrlError>;
```

----------------------------------------

TITLE: Resource Management in Transaction Chaining
DESCRIPTION: Shows how to explicitly free resources associated with transaction builders and signed transactions after they are no longer needed, which can be important in memory-intensive applications.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/transaction-chaining.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
// Build transaction
const txBuilder = lucid.newTx()
  .pay.ToAddress(recipientAddress, { lovelace: 5_000_000n });
  
// Chain, sign and submit
const [newWalletUTxOs, derivedOutputs, txSignBuilder] = await txBuilder.chain();
const signedTx = await txSignBuilder.sign.withWallet().complete();
await signedTx.submit();

// Update wallet state
lucid.overrideUTxOs(newWalletUTxOs);

// Free resources to manage memory
txBuilder.rawConfig().txBuilder.free();
txSignBuilder.toTransaction().free();
signedTx.toTransaction().free();
```

----------------------------------------

TITLE: Register Stake Key - Lucid TypeScript
DESCRIPTION: Registers the wallet's stake key on the Cardano network. Requires a 2 ADA deposit. Creates a new transaction and completes it.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
const tx = await lucid.newTx().registerStake(rewardAddress).complete();
```

----------------------------------------

TITLE: Converting ScriptHash to Hex (Effect)
DESCRIPTION: Method to convert a ScriptHash instance to its hexadecimal string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptHash.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const toHex: (
  instance: CML.ScriptHash,
) => Effect.Effect<string, ScriptHashError>;
```

----------------------------------------

TITLE: Create StakeRegistration Instance CML TypeScript
DESCRIPTION: Static method to create a new StakeRegistration instance from a CML Credential. Returns an Effect that may fail with a StakeRegistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeRegistration.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  stakeCredential: CML.Credential,
) => Effect.Effect<CML.StakeRegistration, StakeRegistrationError>;
```

----------------------------------------

TITLE: Attaching Different Validator Types in Lucid TypeScript
DESCRIPTION: Lists the various methods available in Lucid's transaction builder (`.attach`) for associating different types of validators (Spending, Minting, Certificate, Withdrawal, Vote, Propose) with a transaction. Requires the respective validator objects.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/overview.mdx#_snippet_7

LANGUAGE: typescript
CODE:
```
// Attaching different validator types
.attach.SpendingValidator(validator)    // For spending UTxOs
.attach.MintingPolicy(validator)        // For minting tokens
.attach.CertificateValidator(validator) // For stake operations
.attach.WithdrawalValidator(validator)  // For reward withdrawals
.attach.VoteValidator(validator)        // For governance votes
.attach.ProposeValidator(validator)     // For governance proposals
```

----------------------------------------

TITLE: Define Example UTxOs (TypeScript)
DESCRIPTION: Provides example lists of UTxOs, categorized as `scriptInputs` (inputs controlled by a script) and `randomInputs` (inputs from regular addresses). These lists are used in the subsequent transaction example to demonstrate collecting inputs with and without a redeemer builder.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/redeemer-indexing.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const scriptInputs: UTxO[] = [
  {
    txHash: "a",
    outputIndex: 1,
    address: "scriptAddress",
    assets: { lovelace: 10_000000n },
  },
  {
    txHash: "b",
    outputIndex: 2,
    address: "scriptAddress",
    assets: { lovelace: 20_000000n },
  },
  {
    txHash: "d",
    outputIndex: 4,
    address: "scriptAddress",
    assets: { lovelace: 40_000000n },
  },
];
const randomInputs: UTxO[] = [
  {
    txHash: "c",
    outputIndex: 3,
    address: "randomAddress",
    assets: { lovelace: 30_000000n },
  },
  {
    txHash: "e",
    outputIndex: 5,
    address: "randomAddress",
    assets: { lovelace: 50_000000n },
  },
  {
    txHash: "f",
    outputIndex: 6,
    address: "randomAddress",
    assets: { lovelace: 60_000000n },
  },
];
```

----------------------------------------

TITLE: Inserting Assets into CML MultiAsset (Effect)
DESCRIPTION: This method inserts or updates a map of assets and their quantities under a specific policy ID within a CML.MultiAsset instance. It returns an Effect resolving to the previous map of assets for that policy or undefined if none existed, or a MultiAssetError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const insertAssets: (
  instance: CML.MultiAsset,
  policyId: CML.ScriptHash,
  assets: CML.MapAssetNameToCoin,
) => Effect.Effect<CML.MapAssetNameToCoin | undefined, MultiAssetError>;
```

----------------------------------------

TITLE: Creating CIP25Metadata from CBOR Bytes (Effect)
DESCRIPTION: Parses CBOR bytes to create a CIP25Metadata instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25Metadata.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  data: Uint8Array,
) => Effect.Effect<CML.CIP25Metadata, CIP25MetadataError>;
```

----------------------------------------

TITLE: Withdraw Staking Rewards - Lucid TypeScript
DESCRIPTION: Withdraws accumulated staking rewards to the wallet's balance. Requires the reward address and the amount of rewards to withdraw. Creates and completes the transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_5

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .withdraw(rewardAddress, delegation.rewards)
  .complete();
```

----------------------------------------

TITLE: Serialize Value to Canonical CBOR Hex (Effect)
DESCRIPTION: Serializes a CML.Value instance into its canonical CBOR hexadecimal string representation. Returns an Effect that resolves to a string or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_22

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.Value,
) => Effect.Effect<string, ValueError>;
```

----------------------------------------

TITLE: Constructing MapCommitteeColdCredentialToEpoch Safely (TypeScript)
DESCRIPTION: Static method to create a new instance of MapCommitteeColdCredentialToEpoch wrapped in an Effect, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MapCommitteeColdCredentialToEpoch.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.MapCommitteeColdCredentialToEpoch,
  MapCommitteeColdCredentialToEpochError
>;
```

----------------------------------------

TITLE: Add Required Signer to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a required signer's key hash to the transaction builder. Requires the builder instance and the Ed25519 key hash. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_12

LANGUAGE: typescript
CODE:
```
export declare const addRequiredSigner: (
  instance: CML.TransactionBuilder,
  hash: CML.Ed25519KeyHash,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Constructing DatumOption from JSON (Safe) - TypeScript
DESCRIPTION: Static method fromJson of DatumOption. Creates a DatumOption instance from a JSON string representation, returning an Effect that may contain a DatumOptionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DatumOption.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.DatumOption, DatumOptionError>;
```

----------------------------------------

TITLE: Get Plutus V2 Scripts from TransactionWitnessSetBuilder TypeScript
DESCRIPTION: Retrieves the list of Plutus V2 scripts added to the TransactionWitnessSetBuilder instance. Returns an Effect containing a CML.PlutusV2ScriptList or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSetBuilder.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const getPlutusV2Script: (
  instance: CML.TransactionWitnessSetBuilder,
) => Effect.Effect<CML.PlutusV2ScriptList, TransactionWitnessSetBuilderError>;
```

----------------------------------------

TITLE: Create ScriptPubkey with Effect (TypeScript)
DESCRIPTION: Provides a static method to create a new ScriptPubkey instance from an Ed25519 key hash, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptPubkey.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  ed25519KeyHash: CML.Ed25519KeyHash,
) => Effect.Effect<CML.ScriptPubkey, ScriptPubkeyError>;
```

----------------------------------------

TITLE: Serializing PlutusMap to Canonical CBOR Bytes (Effect) in TypeScript
DESCRIPTION: Serializes a CML.PlutusMap instance into its canonical CBOR byte representation. This method is wrapped in an Effect to handle potential serialization errors, returning an Effect that resolves to a Uint8Array containing the canonical CBOR bytes or fails with a PlutusMapError. It requires the map instance.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.PlutusMap,
) => Effect.Effect<Uint8Array, PlutusMapError>;
```

----------------------------------------

TITLE: Get CBOR Hex of ConstrPlutusData in TypeScript
DESCRIPTION: This method converts a `CML.ConstrPlutusData` instance into its CBOR hexadecimal representation. It returns an `Effect` which may resolve to a string or fail with a `ConstrPlutusDataError`. This function is part of the standard API and wraps the underlying CML method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConstrPlutusData.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.ConstrPlutusData,
) => Effect.Effect<string, ConstrPlutusDataError>;
```

----------------------------------------

TITLE: Constructing PlutusV1Script from CBOR Hex (TypeScript)
DESCRIPTION: Static method to create a PlutusV1Script instance from a hexadecimal string representing CBOR encoded data. Returns an Effect that encapsulates the result or a PlutusV1ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV1Script.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.PlutusV1Script, PlutusV1ScriptError>;
```

----------------------------------------

TITLE: Decoding CBOR Data in TypeScript
DESCRIPTION: Decodes a CBOR encoded string into a structured data type. It can optionally use a schema to guide the decoding process. The function returns an Effect, indicating that the operation may involve side effects or errors, yielding various possible data representations or specific parsing errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_36

LANGUAGE: TypeScript
CODE:
```
export declare const decodeCBOR: <Source, Target extends Data>(
  input: string,
  schema?: Schema.Schema<Source, Target, never> | undefined,
) => Effect.Effect<
  | { readonly _tag: "List"; readonly list: readonly Data[] }
  | { readonly _tag: "Integer"; readonly integer: bigint }
  | { readonly _tag: "ByteArray"; readonly bytearray: string }
  | {
      readonly _tag: "Map";
      readonly entries: readonly { readonly k: Data; readonly v: Data }[];
    }
  | {
      readonly fields: readonly Data[];
      readonly _tag: "Constr";
      readonly index: bigint;
    }
  | Source,
  [
    | YieldWrap<
        Effect.Effect<
          | { readonly _tag: "List"; readonly list: readonly Data[] }
          | { readonly _tag: "Integer"; readonly integer: bigint }
          | { readonly _tag: "ByteArray"; readonly bytearray: string }
          | {
              readonly _tag: "Map";
              readonly entries: readonly {
                readonly k: Data;
                readonly v: Data;
              }[];
            }
          | {
              readonly fields: readonly Data[];
              readonly _tag: "Constr";
              readonly index: bigint;
            },
          CML.PlutusData.PlutusDataError,
          never
        >
      >
    | YieldWrap<Effect.Effect<Source, ParseError, never>>,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<
                | { readonly _tag: "List"; readonly list: readonly Data[] }
                | { readonly _tag: "Integer"; readonly integer: bigint }
                | { readonly _tag: "ByteArray"; readonly bytearray: string }
                | {
                    readonly _tag: "Map";
                    readonly entries: readonly {
                      readonly k: Data;
                      readonly v: Data;
                    }[];
                  }
                | {
                    readonly fields: readonly Data[];
                    readonly _tag: "Constr";
                    readonly index: bigint;
                  },
                CML.PlutusData.PlutusDataError,
                never
              >
            >
          | YieldWrap<Effect.Effect<Source, ParseError, never>>,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer E, infer _R>>]
      ? E
      : never,
  [
    | YieldWrap<
        Effect.Effect<
          | { readonly _tag: "List"; readonly list: readonly Data[] }
          | { readonly _tag: "Integer"; readonly integer: bigint }
          | { readonly _tag: "ByteArray"; readonly bytearray: string }
          | {
              readonly _tag: "Map";
              readonly entries: readonly {
                readonly k: Data;
                readonly v: Data;
              }[];
            }
          | {
              readonly fields: readonly Data[];
              readonly _tag: "Constr";
              readonly index: bigint;
            },
          CML.PlutusData.PlutusDataError,
          never
        >
      >
    | YieldWrap<Effect.Effect<Source, ParseError, never>>,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<
                | { readonly _tag: "List"; readonly list: readonly Data[] }
                | { readonly _tag: "Integer"; readonly integer: bigint }
                | { readonly _tag: "ByteArray"; readonly bytearray: string }
                | {
                    readonly _tag: "Map";
                    readonly entries: readonly {
                      readonly k: Data;
                      readonly v: Data;
                    }[];
                  }
                | {
                    readonly fields: readonly Data[];
                    readonly _tag: "Constr";
                    readonly index: bigint;
                  },
                CML.PlutusData.PlutusDataError,
                never
              >
            >
          | YieldWrap<Effect.Effect<Source, ParseError, never>>,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer _E, infer R>>]
      ? R
      : never
>;
```

----------------------------------------

TITLE: Constructing ScriptAll from Native Scripts (Safe)
DESCRIPTION: Creates a new ScriptAll instance from a list of native scripts. This method is wrapped in an Effect for handling potential errors during construction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptAll.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  nativeScripts: CML.NativeScriptList,
) => Effect.Effect<CML.ScriptAll, ScriptAllError>;
```

----------------------------------------

TITLE: Setting Execution Units for Redeemer (TypeScript)
DESCRIPTION: Sets the execution units (ExUnits) for a specific redeemer within a TxRedeemerBuilder instance. This method is wrapped in an Effect, returning void on success or a TxRedeemerBuilderError on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TxRedeemerBuilder.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const setExunits: (
  instance: CML.TxRedeemerBuilder,
  redeemer: CML.RedeemerWitnessKey,
  exUnits: CML.ExUnits,
) => Effect.Effect<void, TxRedeemerBuilderError>;
```

----------------------------------------

TITLE: Constructing Value from CBOR Hex String (Effect)
DESCRIPTION: Static method to create a Value instance by deserializing a CBOR hex string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Value, ValueError>;
```

----------------------------------------

TITLE: Declaring encodeJsonStrToPlutusDatum Function (TypeScript)
DESCRIPTION: Declares the signature for the safe wrapper function that encodes a JSON string into a Plutus Datum. It takes the JSON string and a schema, returning an Effect which handles potential errors using the EncodeJsonStrToPlutusDatumError class.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/encode_json_str_to_plutus_datum.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const encodeJsonStrToPlutusDatum: (
  json: string,
  schema: CML.CardanoNodePlutusDatumSchema,
) => Effect.Effect<CML.PlutusData, EncodeJsonStrToPlutusDatumError>;
```

----------------------------------------

TITLE: Comprehensive Package Configuration (package.json) - JSON
DESCRIPTION: Example package.json demonstrating how to configure a package to support both ESM and CJS formats using the 'exports' field. Includes main entry points, type definitions, file inclusion, publish configuration, and build/test scripts.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_5

LANGUAGE: json
CODE:
```
{
  "name": "@your-entity/your-package-name",
  "version": "0.0.0",
  "description": "",
  "homepage": "https://github.com/your-organization/your-repo",
  "main": "./dist/esm/index.js",
  "types": "./dist/types/index.d.ts",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/types/index.d.ts",
      "require": "./dist/cjs/index.js",
      "import": "./dist/esm/index.js"
    },
    "./*": {
      "types": "./dist/types/*.d.ts",
      "require": "./dist/cjs/*.js",
      "import": "./dist/esm/*.js"
    },
    "./**/*.js": {
      "types": "./dist/types/*.d.ts",
      "require": "./dist/cjs/*.js",
      "import": "./dist/esm/*.js"
    }
  },
  "files": [
    "dist"
  ],
  "publishConfig": {
    "access": "public"
  },
  "scripts": {
    "build": "rm -rf dist && tsc --project tsconfig.esm.json && tsc --project tsconfig.cjs.json",
    "test": "vitest run",
    "lint": "tsc --noEmit",
    "clean": "rm -rf .turbo && rm -rf node_modules && rm -rf dist"
  },
  "keywords": [],
  "author": "",
  "license": "MIT"
}
```

----------------------------------------

TITLE: Serialize PlutusData to CBOR Hex - TypeScript
DESCRIPTION: Serializes a PlutusData instance into its CBOR hexadecimal string representation. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_28

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.PlutusData,
) => Effect.Effect<string, PlutusDataError>;
```

----------------------------------------

TITLE: Constructing HeaderBody with _new (Effect)
DESCRIPTION: Static method to create a new HeaderBody instance using an Effect wrapper for error handling. Requires various block header components as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/HeaderBody.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  blockNumber: bigint,
  slot: bigint,
  prevHash: CML.BlockHeaderHash | undefined,
  issuerVkey: CML.PublicKey,
  vrfVkey: CML.VRFVkey,
  vrfResult: CML.VRFCert,
  blockBodySize: bigint,
  blockBodyHash: CML.BlockBodyHash,
  operationalCert: CML.OperationalCert,
  protocolVersion: CML.ProtocolVersion,
) => Effect.Effect<CML.HeaderBody, HeaderBodyError>;
```

----------------------------------------

TITLE: Serialize Value to CBOR Bytes (Effect)
DESCRIPTION: Serializes a CML.Value instance into its non-canonical CBOR byte representation. Returns an Effect that resolves to a Uint8Array or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_23

LANGUAGE: ts
CODE:
```
export declare const toCborBytes: (
  instance: CML.Value,
) => Effect.Effect<Uint8Array, ValueError>;
```

----------------------------------------

TITLE: Get PlutusData as Integer - TypeScript
DESCRIPTION: Attempts to cast a PlutusData instance to a BigInteger. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const asInteger: (
  instance: CML.PlutusData,
) => Effect.Effect<CML.BigInteger | undefined, PlutusDataError>;
```

----------------------------------------

TITLE: Create TransactionOutput from CBOR Hex - CML - TypeScript
DESCRIPTION: Deserializes a TransactionOutput from a CBOR hex string. Takes a string containing the hex-encoded CBOR data. Returns an Effect that may fail with TransactionOutputError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.TransactionOutput, TransactionOutputError>;
```

----------------------------------------

TITLE: Creating Stake Registration Certificate in TypeScript
DESCRIPTION: Creates a new stake registration certificate. Requires the stake credential (CML.Credential) and the deposit amount (bigint), returning an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const newRegCert: (
  stakeCredential: CML.Credential,
  deposit: bigint,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Burning Assets with Lucid (TypeScript)
DESCRIPTION: This snippet shows how to burn existing native assets using the Lucid library. Burning is achieved by using negative values for the asset quantities within the `mintAssets` function. The code sets a transaction validity period, attaches the necessary minting policy, completes the transaction, signs it with the wallet, and submits it to the network.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_7

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .mintAssets({
    [policyId + fromText("MyToken")]: -1n,
    [policyId + fromText("MyOtherToken")]: -1n,
  })
  .validTo(Date.now() + 900000)
  .attach.MintingPolicy(mintingPolicy)
  .complete();

const signed = await tx.sign.withWallet().complete();
const txHash = await signed.submit();
```

----------------------------------------

TITLE: Get TransactionOutput from List (Effect) TypeScript
DESCRIPTION: Retrieves a CML.TransactionOutput element from a TransactionOutputList instance by index within an Effect.Effect context. This method provides safe, effectful access to list elements, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputList.ts.md#_snippet_5

LANGUAGE: typescript
CODE:
```
export declare const get: (
  instance: CML.TransactionOutputList,
  index: number,
) => Effect.Effect<CML.TransactionOutput, TransactionOutputListError>;
```

----------------------------------------

TITLE: Constructing Redeemers from JSON (Safe)
DESCRIPTION: Static method to create a Redeemers instance from a JSON string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Redeemers, RedeemersError>;
```

----------------------------------------

TITLE: Controlling Emulator Time in TypeScript
DESCRIPTION: Demonstrates how to manipulate and query the current time within the Lucid emulator, allowing simulation of block and slot progression.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
// Advance time by slots
emulator.awaitSlot(20);

// Advance by blocks
emulator.awaitBlock(1);

// Check current time
const currentTime = emulator.now();
```

----------------------------------------

TITLE: Serialize Script to CBOR Bytes (Effect)
DESCRIPTION: Serializes a `CML.Script` instance into its CBOR byte representation, returning a `Uint8Array` wrapped in an Effect. This operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_25

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Script,
) => Effect.Effect<Uint8Array, ScriptError>;
```

----------------------------------------

TITLE: Constructing CML Credential from Script Hash (Effect)
DESCRIPTION: Creates a CML Credential instance representing a script credential using a provided ScriptHash. This static method returns an Effect, allowing for error handling using the CredentialError type.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Credential.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const newScript: (
  hash: CML.ScriptHash,
) => Effect.Effect<CML.Credential, CredentialError>;
```

----------------------------------------

TITLE: Converting Transaction to CBOR Bytes (Effect)
DESCRIPTION: Method to convert a CML.Transaction instance into a Uint8Array representing its CBOR encoding, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_15

LANGUAGE: ts
CODE:
```
export declare const toCborBytes: (
  instance: CML.Transaction,
) => Effect.Effect<Uint8Array, TransactionError>;
```

----------------------------------------

TITLE: Encoding Cardano Address to CBOR (TypeScript)
DESCRIPTION: Encodes a typed Cardano Address structure into its CBOR hexadecimal string representation. Takes an Address object as input. Returns the CBOR encoded address as a hexadecimal string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Address.ts.md#_snippet_5

LANGUAGE: ts
CODE:
```
import { Address } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = Address.fromBech32(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
).pipe(Effect.map(Address.toCBOR));

const cborHex = Effect.runSync(effect);
assert(typeof cborHex === "string");
assert(cborHex.length > 0);
```

----------------------------------------

TITLE: Setting TransactionOutput Amount (TypeScript)
DESCRIPTION: Method setAmount of TransactionOutput. Sets the value amount for the instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_22

LANGUAGE: ts
CODE:
```
export declare const setAmount: (
  instance: CML.TransactionOutput,
  amount: CML.Value,
) => Effect.Effect<void, TransactionOutputError>;
```

----------------------------------------

TITLE: Setting Collateral Return for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the setCollateralReturn method of TransactionBuilder. This method sets the collateral return output for the transaction and returns an Effect indicating completion (void) or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_37

LANGUAGE: TypeScript
CODE:
```
export declare const setCollateralReturn: (
  instance: CML.TransactionBuilder,
  output: CML.TransactionOutput,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Deriving Public Key Hash using CML (TypeScript)
DESCRIPTION: Shows how to use the Cardano Multiplatform Library (CML) directly within a TypeScript environment to derive a public key hash from a Bech32 encoded private key. This provides a more granular control over key management operations compared to high-level Lucid APIs. Requires the CML library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/under-the-hood.mdx#_snippet_3

LANGUAGE: TypeScript
CODE:
```
const pubKeyHash = CML.PrivateKey.from_bech32(privateKey)
  .to_public()
  .hash()
  .to_hex();
```

----------------------------------------

TITLE: Serialize PoolVotingThresholds to Canonical CBOR Bytes (TypeScript)
DESCRIPTION: Serializes a PoolVotingThresholds instance into its canonical CBOR byte representation. This function is wrapped in an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolVotingThresholds.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.PoolVotingThresholds,
) => Effect.Effect<Uint8Array, PoolVotingThresholdsError>;
```

----------------------------------------

TITLE: Customizing Emulator Protocol Parameters in TypeScript
DESCRIPTION: Illustrates how to create a Lucid emulator instance with custom protocol parameters, overriding default values for testing specific scenarios like transaction fees or execution limits.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/emulator.mdx#_snippet_6

LANGUAGE: typescript
CODE:
```
// Customize protocol parameters for testing
const customEmulator = new Emulator(
  [/* accounts */],
  {
    ...PROTOCOL_PARAMETERS_DEFAULT,
    minFeeA: 0,             // per-byte fee
    minFeeB: 0,             // constant fee
    priceMem: 0,            // memory price
    priceStep: 0,            // execution price
    coinsPerUtxoByte: 0n,   // min-ADA requirement
    maxTxExMem: 14000000,   // max transaction execution memory
    maxTxExSteps: 10000000000 // max transaction execution steps
  }
);

const lucid = await Lucid(customEmulator, "Custom");
```

----------------------------------------

TITLE: Serialize SpendingData to CBOR Hex (Effect)
DESCRIPTION: Provides a safe, Effect-wrapped function to serialize a CML.SpendingData instance to a CBOR hex string. This is convenient for representing the data as a human-readable string within an Effect workflow. Returns Effect<string, SpendingDataError>.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SpendingData.ts.md#_snippet_17

LANGUAGE: ts
CODE:
```
export declare const toCborHex: (
  instance: CML.SpendingData,
) => Effect.Effect<string, SpendingDataError>;
```

----------------------------------------

TITLE: Initializing PlutusMap (Effect) in TypeScript
DESCRIPTION: Creates a new empty CML.PlutusMap instance wrapped in an Effect. This method is the safe way to instantiate a new map, handling potential errors within the Effect monad. It returns an Effect that resolves to a CML.PlutusMap or fails with a PlutusMapError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: () => Effect.Effect<CML.PlutusMap, PlutusMapError>;
```

----------------------------------------

TITLE: Inserting VotingProcedures Value by Key (Effect) - TypeScript
DESCRIPTION: Method to insert or update a value in the VotingProcedures instance using a CML.Voter key. Returns an Effect resolving to the previous value (or undefined) or failing with a VotingProceduresError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VotingProcedures.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const insert: (
  instance: CML.VotingProcedures,
  key: CML.Voter,
  value: CML.MapGovActionIdToVotingProcedure,
) => Effect.Effect<
  CML.MapGovActionIdToVotingProcedure | undefined,
  VotingProceduresError
>;
```

----------------------------------------

TITLE: Serializing RedeemerVal to CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Serializes a RedeemerVal instance into its CBOR byte representation. This method is wrapped in an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.RedeemerVal,
) => Effect.Effect<Uint8Array, RedeemerValError>;
```

----------------------------------------

TITLE: Serializing ScriptAny to CBOR Bytes (Effect)
DESCRIPTION: Converts a ScriptAny instance into its CBOR byte representation. This operation is wrapped in an Effect and returns a Uint8Array on success or a ScriptAnyError on failure. It takes the ScriptAny instance as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptAny.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ScriptAny,
) => Effect.Effect<Uint8Array, ScriptAnyError>;
```

----------------------------------------

TITLE: Serialize to JSON String - DRepVotingThresholds - TypeScript
DESCRIPTION: Serializes a DRepVotingThresholds instance into a JSON string. This method returns an Effect that resolves to a string or fails with a DRepVotingThresholdsError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DRepVotingThresholds.ts.md#_snippet_23

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.DRepVotingThresholds,
) => Effect.Effect<string, DRepVotingThresholdsError>;
```

----------------------------------------

TITLE: Serializing PrivateKey to Raw Bytes (Effect)
DESCRIPTION: Serializes a CML PrivateKey instance into its raw byte representation (Uint8Array), wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PrivateKey.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const toRawBytes: (
  instance: CML.PrivateKey,
) => Effect.Effect<Uint8Array, PrivateKeyError>;
```

----------------------------------------

TITLE: Converting CIP25Metadata to JavaScript Value (Effect)
DESCRIPTION: Converts a CIP25Metadata instance into a standard JavaScript value representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25Metadata.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toJsValue: (
  instance: CML.CIP25Metadata,
) => Effect.Effect<any, CIP25MetadataError>;
```

----------------------------------------

TITLE: Get Public Key (Effect)
DESCRIPTION: Method to get the public key from a Bip32PrivateKey instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Bip32PrivateKey.ts.md#_snippet_0

LANGUAGE: ts
CODE:
```
export declare const toPublic: (
  instance: CML.Bip32PrivateKey,
) => Effect.Effect<CML.Bip32PublicKey, Bip32PrivateKeyError>;
```

----------------------------------------

TITLE: Getting Address Kind (Effect)
DESCRIPTION: Retrieves the kind of a CML.Address instance using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_17

LANGUAGE: ts
CODE:
```
export declare const kind: (
  instance: CML.Address,
) => Effect.Effect<CML.AddressKind, AddressError>;
```

----------------------------------------

TITLE: Deserializing ProposalProcedure from JSON with Effect
DESCRIPTION: Deserializes a ProposalProcedure instance from a JSON string. This operation is wrapped in an Effect that can fail with a ProposalProcedureError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedure.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.ProposalProcedure, ProposalProcedureError>;
```

----------------------------------------

TITLE: Constructing Relay from CBOR Hex (TypeScript)
DESCRIPTION: Static method fromCborHex of Relay. Creates a Relay instance from a hexadecimal string containing CBOR encoded data. Returns an Effect that resolves to a CML.Relay or fails with a RelayError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Relay.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Relay, RelayError>;
```

----------------------------------------

TITLE: Creating PlutusMap from CBOR Hex (Effect) in TypeScript
DESCRIPTION: Deserializes a CML.PlutusMap instance from a hexadecimal string containing CBOR encoded data. This method uses the Effect wrapper to manage potential errors during deserialization, returning an Effect that resolves to the CML.PlutusMap or fails with a PlutusMapError. It takes the CBOR hex string as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_2

LANGUAGE: typescript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.PlutusMap, PlutusMapError>;
```

----------------------------------------

TITLE: Encoding VRFKeyHash to Raw Bytes (Effect)
DESCRIPTION: Method toRawBytes of VRFKeyHash. Encodes a VRFKeyHash instance into a Uint8Array of raw bytes, returning an Effect that may fail with VRFKeyHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VRFKeyHash.ts.md#_snippet_10

LANGUAGE: typescript
CODE:
```
export declare const toRawBytes: (
  instance: CML.VRFKeyHash,
) => Effect.Effect<Uint8Array, VRFKeyHashError>;
```

----------------------------------------

TITLE: Getting Port from SingleHostName (Safe)
DESCRIPTION: Method to retrieve the optional port number from a SingleHostName instance. The operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SingleHostName.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const port: (
  instance: CML.SingleHostName,
) => Effect.Effect<number | undefined, SingleHostNameError>;
```

----------------------------------------

TITLE: Adding Script Hash to CML RequiredWitnessSet (Effect)
DESCRIPTION: Adds a required script hash to a CML.RequiredWitnessSet instance, wrapped in an Effect. This indicates that a specific script (Plutus or Native) is required for the transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RequiredWitnessSet.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const addScriptHash: (
  instance: CML.RequiredWitnessSet,
  scriptHash: CML.ScriptHash,
) => Effect.Effect<void, RequiredWitnessSetError>;
```

----------------------------------------

TITLE: Serializing ExUnits to Canonical CBOR Bytes with Effect (Safe)
DESCRIPTION: Method `toCanonicalCborBytes` of ExUnits. Serializes the ExUnits instance to canonical CBOR bytes (Uint8Array), wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_13

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.ExUnits,
) => Effect.Effect<Uint8Array, ExUnitsError>;
```

----------------------------------------

TITLE: Serializing PoolRegistration to CBOR Hex (Safe) - TypeScript
DESCRIPTION: Serializes a PoolRegistration instance to a CBOR hex string. This method returns an Effect that handles potential errors during serialization.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolRegistration.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.PoolRegistration,
) => Effect.Effect<string, PoolRegistrationError>;
```

----------------------------------------

TITLE: Adding Native Script Witness with Effect
DESCRIPTION: Method to configure the SingleInputBuilder instance to use a native script witness, including witness information, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SingleInputBuilder.ts.md#_snippet_6

LANGUAGE: ts
CODE:
```
export declare const nativeScript: (
  instance: CML.SingleInputBuilder,
  _nativeScript: CML.NativeScript,
  witnessInfo: CML.NativeScriptWitnessInfo,
) => Effect.Effect<CML.InputBuilderResult, SingleInputBuilderError>;
```

----------------------------------------

TITLE: Getting VotingProcedures Value by Key (Effect) - TypeScript
DESCRIPTION: Method to retrieve a value from the VotingProcedures instance using a CML.Voter key. Returns an Effect resolving to the value (or undefined) or failing with a VotingProceduresError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VotingProcedures.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const get: (
  instance: CML.VotingProcedures,
  key: CML.Voter,
) => Effect.Effect<
  CML.MapGovActionIdToVotingProcedure | undefined,
  VotingProceduresError
>;
```

----------------------------------------

TITLE: Getting maxBlockBodySize from ProtocolParamUpdate in TypeScript
DESCRIPTION: This method retrieves the maximum block body size from a ProtocolParamUpdate instance. It takes a CML.ProtocolParamUpdate object as input and returns an Effect.Effect that resolves to a bigint or undefined, or rejects with a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_22

LANGUAGE: typescript
CODE:
```
export declare const maxBlockBodySize: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<bigint | undefined, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Complete DRep Voting Delegation Example - Lucid Evolution - TypeScript
DESCRIPTION: This comprehensive example illustrates the end-to-end process of delegating voting power to a DRep using Lucid Evolution. It covers initializing Lucid, selecting a wallet, retrieving the reward address, converting the DRep ID, building the transaction, signing it with the wallet, and submitting it to the blockchain.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_6

LANGUAGE: TypeScript
CODE:
```
import { Lucid, Blockfrost, drepIDToCredential } from "@lucid-evolution/lucid";

// Initialize Lucid
const lucid = await Lucid(
  new Blockfrost(
    "https://cardano-mainnet.blockfrost.io/api/v0",
    "<blockfrost-api-key>"
  ),
  "Mainnet"
);

// Select wallet
lucid.selectWallet.fromPrivateKey(privateKey);

// Get your reward address
const rewardAddress = await lucid.wallet().rewardAddress();

// Convert DRep ID to credential
const drepId = "drep1...";
const drepCredential = drepIDToCredential(drepId);

// Build, sign and submit transaction
const tx = await lucid
  .newTx()
  .delegate.VoteToDRep(rewardAddress, drepCredential) // or use a predefined strategy
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Constructing TransactionHash from Hex (TypeScript)
DESCRIPTION: Static method to create a CML.TransactionHash instance from a hexadecimal string. Returns an Effect that can fail with TransactionHashError, ensuring errors during parsing are handled.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionHash.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.TransactionHash, TransactionHashError>;
```

----------------------------------------

TITLE: Deserializing ProposalProcedure from CBOR Hex with Effect
DESCRIPTION: Deserializes a ProposalProcedure instance from a hexadecimal string containing its CBOR representation. This operation is wrapped in an Effect that can fail with a ProposalProcedureError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedure.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.ProposalProcedure, ProposalProcedureError>;
```

----------------------------------------

TITLE: Create MultiHostName from CBOR Hex (TypeScript)
DESCRIPTION: Deserializes a MultiHostName instance from a hexadecimal string containing CBOR encoded data. This operation is wrapped in an Effect, which can fail with a MultiHostNameError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiHostName.ts.md#_snippet_2

LANGUAGE: typescript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.MultiHostName, MultiHostNameError>;
```

----------------------------------------

TITLE: Convert ProposalProcedure to CBOR Bytes (Effect)
DESCRIPTION: Provides a function to serialize a CML.ProposalProcedure instance into its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProposalProcedure.ts.md#_snippet_16

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ProposalProcedure,
) => Effect.Effect<Uint8Array, ProposalProcedureError>;
```

----------------------------------------

TITLE: Constructing StakeVoteDelegCert with Effect (TypeScript)
DESCRIPTION: Creates a new StakeVoteDelegCert instance using the provided stake credential, pool hash, and DRep. This method is wrapped in an Effect, indicating it may fail and requires effect handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeVoteDelegCert.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  stakeCredential: CML.Credential,
  pool: CML.Ed25519KeyHash,
  dRep: CML.DRep,
) => Effect.Effect<CML.StakeVoteDelegCert, StakeVoteDelegCertError>;
```

----------------------------------------

TITLE: Creating Pool Registration Certificate in TypeScript
DESCRIPTION: Creates a new pool registration certificate. Takes CML.PoolParams as input and returns an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const newPoolRegistration: (
  poolParams: CML.PoolParams,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Set Pool Deposit TransactionBuilderConfigBuilder TypeScript
DESCRIPTION: Sets the required deposit amount for staking pool registration or retirement for the transaction builder configuration. This method returns an Effect, indicating it might involve side effects or potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilderConfigBuilder.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const poolDeposit: (
  instance: CML.TransactionBuilderConfigBuilder,
  _poolDeposit: bigint,
) => Effect.Effect<
  CML.TransactionBuilderConfigBuilder,
  TransactionBuilderConfigBuilderError
>;
```

----------------------------------------

TITLE: fromBech32 function Example - TypeScript
DESCRIPTION: Example demonstrating how to use the fromBech32 function to get the address tag from a Bech32 encoded address string using Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/AddressTag.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
import { AddressTag } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = AddressTag.fromBech32(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const tag = Effect.runSync(effect);
assert(tag === "Base");
```

----------------------------------------

TITLE: Serialize PlutusV2Script to CBOR Bytes (Effect)
DESCRIPTION: Method toCborBytes of PlutusV2Script. Converts a PlutusV2Script instance into its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2Script.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.PlutusV2Script,
) => Effect.Effect<Uint8Array, PlutusV2ScriptError>;
```

----------------------------------------

TITLE: Converting AnchorDocHash to Hex (Safe)
DESCRIPTION: Method to convert an AnchorDocHash instance to its hexadecimal string representation. Returns an Effect that succeeds with the string or fails with an AnchorDocHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AnchorDocHash.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const toHex: (
  instance: CML.AnchorDocHash,
) => Effect.Effect<string, AnchorDocHashError>;
```

----------------------------------------

TITLE: Getting Address Staking Credential (Effect)
DESCRIPTION: Retrieves the staking credential of a CML.Address instance using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_20

LANGUAGE: ts
CODE:
```
export declare const stakingCred: (
  instance: CML.Address,
) => Effect.Effect<CML.Credential | undefined, AddressError>;
```

----------------------------------------

TITLE: Getting TransactionMetadatum as Map (Effect)
DESCRIPTION: Method asMap of TransactionMetadatum. Returns the metadatum as a CML.MetadatumMap wrapped in an Effect, or undefined if the metadatum is not a map.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_18

LANGUAGE: typescript
CODE:
```
export declare const asMap: (
  instance: CML.TransactionMetadatum,
) => Effect.Effect<CML.MetadatumMap | undefined, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Convert ScriptNOfK to CBOR Bytes (Effect) - TypeScript
DESCRIPTION: Serializes a ScriptNOfK instance into its CBOR byte representation. Returns an Effect that resolves to the Uint8Array or a ScriptNOfKError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptNOfK.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ScriptNOfK,
) => Effect.Effect<Uint8Array, ScriptNOfKError>;
```

----------------------------------------

TITLE: Basic Transaction Chaining Example
DESCRIPTION: Illustrates chaining two simple transactions. The first transaction is built and chained, then signed and submitted. The wallet's UTXOs are updated using `overrideUTxOs()`, allowing the second transaction to be built using the new state before the first confirms on-chain.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/transaction-chaining.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
// First transaction
const [newWalletUTxOs, derivedOutputs, txSignBuilder] = await lucid
  .newTx()
  .pay.ToAddress(recipientAddress, { lovelace: 5_000_000n })
  .chain();

// Sign and submit
const signedTx = await txSignBuilder.sign.withWallet().complete();
await signedTx.submit();

// Update wallet UTXOs
lucid.overrideUTxOs(newWalletUTxOs);

// Second transaction can now use updated UTXOs
const [newWalletUTxOs2, derivedOutputs2, txSignBuilder2] = await lucid
  .newTx()
  .pay.ToAddress(recipientAddress2, { lovelace: 3_000_000n })
  .chain();

// Sign and submit second transaction
const signedTx2 = await txSignBuilder2.sign.withWallet().complete();
await signedTx2.submit();

// Update wallet UTXOs again
lucid.overrideUTxOs(newWalletUTxOs2);
```

----------------------------------------

TITLE: Creating TransactionInputList (Safe) - TypeScript
DESCRIPTION: Creates a new instance of CML.TransactionInputList wrapped in an Effect, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInputList.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.TransactionInputList,
  TransactionInputListError
>;
```

----------------------------------------

TITLE: Creating TransactionMetadatum from Text - CML/TypeScript
DESCRIPTION: Static method to create a `TransactionMetadatum` instance representing a text string. It takes a string and returns an `Effect` that may yield the `TransactionMetadatum` or a `TransactionMetadatumError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const newText: (
  text: string,
) => Effect.Effect<CML.TransactionMetadatum, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Convert Value to JavaScript Value (Effect)
DESCRIPTION: Converts a CML.Value instance into a standard JavaScript representation. Returns an Effect that resolves to any type or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_25

LANGUAGE: ts
CODE:
```
export declare const toJsValue: (
  instance: CML.Value,
) => Effect.Effect<any, ValueError>;
```

----------------------------------------

TITLE: Create KeyHash from Bytes (TypeScript)
DESCRIPTION: Creates a KeyHash instance directly from a Uint8Array of bytes. Returns an Effect that may contain a KeyHash or a KeyHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/KeyHash.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromBytes: SerdeImpl.FromBytes<KeyHash, KeyHashError>;
```

LANGUAGE: TypeScript
CODE:
```
import { KeyHash, Bytes } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const bytes = Bytes.fromHexOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const keyHashEffect = KeyHash.fromBytes(bytes);
const keyHash = Effect.runSync(keyHashEffect);
assert(keyHash._tag === "KeyHash");
assert(
  keyHash.hash === "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: Serializing RedeemerVal to Canonical CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Serializes a RedeemerVal instance into its canonical CBOR byte representation. This method is wrapped in an Effect to handle potential serialization errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_12

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.RedeemerVal,
) => Effect.Effect<Uint8Array, RedeemerValError>;
```

----------------------------------------

TITLE: Constructing ExUnits from CBOR Hex with Effect (Safe)
DESCRIPTION: Static method `fromCborHex` of ExUnits. Deserializes ExUnits from a hexadecimal string containing CBOR, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_2

LANGUAGE: typescript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.ExUnits, ExUnitsError>;
```

----------------------------------------

TITLE: Constructing ScriptAll from CBOR Hex (Safe)
DESCRIPTION: Deserializes a ScriptAll instance from its CBOR hexadecimal string representation. This method uses the Effect wrapper for robust error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptAll.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.ScriptAll, ScriptAllError>;
```

----------------------------------------

TITLE: Serializing Certificate to CBOR Bytes in TypeScript
DESCRIPTION: Serializes a CML.Certificate instance into its CBOR byte representation. Returns an Effect that resolves to a Uint8Array containing the bytes, handling potential CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_62

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Certificate,
) => Effect.Effect<Uint8Array, CertificateError>;
```

----------------------------------------

TITLE: Decoding Arbitrary Bytes from Metadatum (Effect, TypeScript)
DESCRIPTION: Provides a safe, Effect-wrapped function to decode arbitrary bytes from Cardano Transaction Metadatum. It returns an Effect that resolves to a Uint8Array or undefined, or fails with a DecodeArbitraryBytesFromMetadatumError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/decode_arbitrary_bytes_from_metadatum.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const decodeArbitraryBytesFromMetadatum: (
  metadata: CML.TransactionMetadatum,
) => Effect.Effect<
  Uint8Array | undefined,
  DecodeArbitraryBytesFromMetadatumError
>;
```

----------------------------------------

TITLE: Serialize PlutusV2Script to CBOR Hex (Effect)
DESCRIPTION: Method toCborHex of PlutusV2Script. Converts a PlutusV2Script instance into its CBOR hexadecimal string representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV2Script.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.PlutusV2Script,
) => Effect.Effect<string, PlutusV2ScriptError>;
```

----------------------------------------

TITLE: Creating PlutusMap from CBOR Bytes (Effect) in TypeScript
DESCRIPTION: Deserializes a CML.PlutusMap instance from a Uint8Array containing CBOR encoded data. This method is wrapped in an Effect to handle potential deserialization errors, returning an Effect that resolves to the CML.PlutusMap or fails with a PlutusMapError. It requires the CBOR bytes as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.PlutusMap, PlutusMapError>;
```

----------------------------------------

TITLE: Serializing HeaderBody to canonical CBOR hex in TypeScript
DESCRIPTION: Serializes a CML.HeaderBody instance into its canonical CBOR hexadecimal string representation. This method returns an Effect.Effect wrapping a string, handling potential HeaderBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/HeaderBody.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.HeaderBody,
) => Effect.Effect<string, HeaderBodyError>;
```

----------------------------------------

TITLE: Datums (Inline) - Lucid Evolution - TypeScript
DESCRIPTION: Shows how to include an inline datum when creating a transaction output using the `pay.ToAddressWithData` method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_5

LANGUAGE: typescript
CODE:
```
// As inline
const tx = await lucid
  .newTx()
  .pay.ToAddressWithData(
    "addr_test...",
    { kind: "inline", value: Data.to("31313131") },
    { lovelace: 5000000n }
  )
  .complete();
```

----------------------------------------

TITLE: Chaining Transactions using Lucid Evolution
DESCRIPTION: Transaction chaining allows linking multiple transactions in one block. The `chain()` endpoint returns new wallet inputs, derived outputs, and the transaction object. The subsequent call to `user.overrideUTxOs()` updates the wallet's UTXOs with the results from the completed transaction, preparing for the next chained transaction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/wallet/CHANGELOG.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
  const [newWalletInputs, derivedOutputs, tx] = await user
    .newTx()
    .pay.ToAddressWithData(
        contractAddress,
        {
          kind: "inline",
          value: datum,
        },
        { lovelace: 10_000_000n }
      )
    .chain();

  const signed = await tx.sign.withWallet().complete();
  const txHash = await signed.submit();

user.overrideUTxOs(newWalletInputs);
```

----------------------------------------

TITLE: Getting Assets for Policy from Mint with Effect in CML TypeScript
DESCRIPTION: This signature defines a method to retrieve all assets and their quantities associated with a specific policy ID within a Mint instance. It returns a map or undefined wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Mint.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const getAssets: (
  instance: CML.Mint,
  key: CML.ScriptHash,
) => Effect.Effect<CML.MapAssetNameToNonZeroInt64 | undefined, MintError>;
```

----------------------------------------

TITLE: Constructing Redeemers from CBOR Bytes (Safe)
DESCRIPTION: Static method to create a Redeemers instance from CBOR bytes, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.Redeemers, RedeemersError>;
```

----------------------------------------

TITLE: Running Specific Aiken Tests (sh)
DESCRIPTION: Uses the `aiken check` command with the `-m` flag to run only tests whose names match the provided string pattern (e.g., `foo`). Useful for focusing on specific test suites during development.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/lucid/test/specs/contracts/README.md#_snippet_4

LANGUAGE: sh
CODE:
```
aiken check -m foo
```

----------------------------------------

TITLE: Adding Mint Redeemer to Builder TypeScript
DESCRIPTION: Adds a mint redeemer result to the RedeemerSetBuilder instance using an Effect wrapper. Requires the builder instance and a MintBuilderResult. Returns an Effect that resolves to void or a RedeemerSetBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerSetBuilder.ts.md#_snippet_4

LANGUAGE: typescript
CODE:
```
export declare const addMint: (
  instance: CML.RedeemerSetBuilder,
  result: CML.MintBuilderResult,
) => Effect.Effect<void, RedeemerSetBuilderError>;
```

----------------------------------------

TITLE: Create KeyHash from CBOR Hex String (TypeScript)
DESCRIPTION: Creates a KeyHash instance by decoding a CBOR hexadecimal string. Returns an Effect that may contain a KeyHash or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/KeyHash.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const fromCBOR: SerdeImpl.FromCBOR<
  KeyHash,
  CBOR.CBORError | Bytes.BytesError | KeyHashError
>;
```

LANGUAGE: TypeScript
CODE:
```
import { KeyHash } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const cborHex = "581cc37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f";
const keyHashEffect = KeyHash.fromCBOR(cborHex);
const keyHash = Effect.runSync(keyHashEffect);
assert(keyHash._tag === "KeyHash");
assert(
  keyHash.hash === "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: ExUnits Type Alias - TypeScript
DESCRIPTION: Documents the ExUnits type alias. It provides a convenient alias for the CML.ExUnits class, simplifying type declarations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_29

LANGUAGE: ts
CODE:
```
export type ExUnits = CML.ExUnits;
```

----------------------------------------

TITLE: Constructing GenesisDelegateHash from Hex (Effect)
DESCRIPTION: Static method fromHex of GenesisDelegateHash. Creates a GenesisDelegateHash from a hexadecimal string, returning an Effect that may fail with GenesisDelegateHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/GenesisDelegateHash.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.GenesisDelegateHash, GenesisDelegateHashError>;
```

----------------------------------------

TITLE: Getting Stake Witness from CML CIP36RegistrationWitness (Effect)
DESCRIPTION: Retrieves the stake witness signature from a CIP36RegistrationWitness instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP36RegistrationWitness.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const stakeWitness: (
  instance: CML.CIP36RegistrationWitness,
) => Effect.Effect<CML.Ed25519Signature, CIP36RegistrationWitnessError>;
```

----------------------------------------

TITLE: Getting Pool Key Hash from PoolRetirement with CML in TypeScript
DESCRIPTION: Retrieves the pool key hash associated with a PoolRetirement instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolRetirement.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const pool: (
  instance: CML.PoolRetirement,
) => Effect.Effect<CML.Ed25519KeyHash, PoolRetirementError>;
```

----------------------------------------

TITLE: Constructing TransactionBody from JSON (Effect)
DESCRIPTION: This static method constructs a TransactionBody instance from its JSON string representation. It returns an Effect, indicating that the operation may fail with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.TransactionBody, TransactionBodyError>;
```

----------------------------------------

TITLE: Hashing PlutusScript (TypeScript)
DESCRIPTION: Calculates the hash of a PlutusScript instance, returning an Effect that yields the script hash or fails with PlutusScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusScript.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const hash: (
  instance: CML.PlutusScript,
) => Effect.Effect<CML.ScriptHash, PlutusScriptError>;
```

----------------------------------------

TITLE: Freeing MetadatumList (Safe) - TypeScript
DESCRIPTION: Frees the memory associated with a CML.MetadatumList instance, wrapped in an Effect for error handling. Important for resource management.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MetadatumList.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const free: (
  instance: CML.MetadatumList,
) => Effect.Effect<void, MetadatumListError>;
```

----------------------------------------

TITLE: Creating PublicKey from Bech32 (Effect) - TypeScript
DESCRIPTION: Creates a CML.PublicKey instance from a Bech32 encoded string. Returns an Effect that resolves to the PublicKey or fails with a PublicKeyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PublicKey.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.PublicKey, PublicKeyError>;
```

----------------------------------------

TITLE: Getting TreasuryWithdrawalsAction Policy Hash (Safe) - TypeScript
DESCRIPTION: Retrieves the policy hash associated with a TreasuryWithdrawalsAction instance. Returns an Effect yielding the hash or undefined, which may fail with TreasuryWithdrawalsActionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TreasuryWithdrawalsAction.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const policyHash: (
  instance: CML.TreasuryWithdrawalsAction,
) => Effect.Effect<CML.ScriptHash | undefined, TreasuryWithdrawalsActionError>;
```

----------------------------------------

TITLE: Getting protocol version from HeaderBody in TypeScript
DESCRIPTION: Retrieves the protocol version from a CML.HeaderBody instance. This method returns an Effect.Effect wrapping a CML.ProtocolVersion, handling potential HeaderBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/HeaderBody.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const protocolVersion: (
  instance: CML.HeaderBody,
) => Effect.Effect<CML.ProtocolVersion, HeaderBodyError>;
```

----------------------------------------

TITLE: Serializing RedeemerVal to CBOR Hex with Effect (TypeScript)
DESCRIPTION: Serializes a RedeemerVal instance into its CBOR hexadecimal string representation. This method uses the Effect wrapper to manage potential errors during serialization or hex encoding.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.RedeemerVal,
) => Effect.Effect<string, RedeemerValError>;
```

----------------------------------------

TITLE: Creating StakeholderId from Hex using CML TypeScript
DESCRIPTION: Static method to create a StakeholderId instance from a hexadecimal string. Returns an Effect.Effect wrapping the StakeholderId or a StakeholderIdError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeholderId.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.StakeholderId, StakeholderIdError>;
```

----------------------------------------

TITLE: Retrieving Plutus V2 Scripts from TransactionWitnessSet in TypeScript
DESCRIPTION: This method retrieves the list of Plutus V2 scripts from a TransactionWitnessSet instance. It returns an optional CML.PlutusV2ScriptList or undefined if none exist.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSet.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const plutusV2Scripts: (
  instance: CML.TransactionWitnessSet,
) => Effect.Effect<
  CML.PlutusV2ScriptList | undefined,
  TransactionWitnessSetError
>;
```

----------------------------------------

TITLE: Getting Script Hash from CML Credential (Effect)
DESCRIPTION: Attempts to retrieve the script hash (ScriptHash) from a CML Credential instance if it is a script credential. Returns undefined if it's a public key credential. The operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Credential.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const asScript: (
  instance: CML.Credential,
) => Effect.Effect<CML.ScriptHash | undefined, CredentialError>;
```

----------------------------------------

TITLE: Using and Handling Domain-Specific Errors (TypeScript)
DESCRIPTION: Implements a `sendTransaction` function that returns an `Effect` which can fail with one of the domain-specific error types defined previously. It includes checks for insufficient funds, invalid address, and expiration, yielding the appropriate error type. The example also shows how client code can use `Effect.catchTags` to handle each specific error type differently.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_31

LANGUAGE: TypeScript
CODE:
```
// Function that uses domain-specific errors
export const sendTransaction = (
  tx: Transaction,
): Effect.Effect<TransactionId, TransactionError> =>
  Effect.fnUntraced(function* () {
    // Check for sufficient funds
    if (tx.amount > tx.wallet.balance) {
      return yield* new InsufficientFundsError({
        available: tx.wallet.balance,
        required: tx.amount,
        walletId: tx.wallet.id,
      });
    }

    // Validate address
    if (!isValidAddress(tx.recipientAddress)) {
      return yield* new InvalidAddressError({
        address: tx.recipientAddress,
        reason: getAddressInvalidReason(tx.recipientAddress),
      });
    }

    // Check expiration
    if (tx.expiresAt < new Date()) {
      return yield* new TransactionExpiredError({
        expiresAt: tx.expiresAt,
        currentTime: new Date(),
      });
    }

    // Process transaction...
    return yield* Effect.succeed(generateTransactionId());
  });

// Client code can handle specific error types through pattern matching
const handleTransaction = (tx: Transaction) =>
  Effect.catchTags(sendTransaction(tx), {
    InsufficientFundsError: (e) =>
      Effect.logError(
        `Not enough funds. Available: ${e.available}, Required: ${e.required}`,
      ),
    InvalidAddressError: (e) =>
      Effect.logError(`Invalid address: ${e.address}. Reason: ${e.reason}`),
    TransactionExpiredError: (e) =>
      Effect.logError(`Transaction expired at ${e.expiresAt.toISOString()}`),
  });
```

----------------------------------------

TITLE: Datums (Hash) - Lucid Evolution - TypeScript
DESCRIPTION: Shows how to include a datum hash when creating a transaction output using the `pay.ToAddressWithData` method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
// As hash
const tx = await lucid
  .newTx()
  .pay.ToAddressWithData(
    "addr_test...",
    { kind: "hash", value: Data.to("31313131") },
    { lovelace: 5000000n }
  )
  .complete();
```

----------------------------------------

TITLE: Constructing DatumOption from CBOR Hex (Safe) - TypeScript
DESCRIPTION: Static method fromCborHex of DatumOption. Creates a DatumOption instance from a CBOR encoded hexadecimal string, returning an Effect that may contain a DatumOptionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DatumOption.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.DatumOption, DatumOptionError>;
```

----------------------------------------

TITLE: Encoding Data to CBOR using Schema (TypeScript)
DESCRIPTION: This function encodes an input value into a CBOR string. It optionally accepts a schema to guide the encoding process and options for canonical representation or parsing. It returns an `Effect` that resolves to the CBOR string or fails with a `ParseError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_38

LANGUAGE: TypeScript
CODE:
```
export declare const encodeCBOR: <Source, Target extends Data>(
  input: unknown,
  schema?: Schema.Schema<Source, Target, never> | undefined,
  options?:
    | { canonical?: boolean; parseOptions?: SchemaAST.ParseOptions }
    | undefined,
) => Effect.Effect<
  string,
  [YieldWrap<Effect.Effect<Data, ParseError, never>>] extends [never]
    ? never
    : [YieldWrap<Effect.Effect<Data, ParseError, never>>] extends [
          YieldWrap<Effect.Effect<infer _A, infer E, infer _R>>,
        ]
      ? E
      : never,
  [YieldWrap<Effect.Effect<Data, ParseError, never>>] extends [never]
    ? never
    : [YieldWrap<Effect.Effect<Data, ParseError, never>>] extends [
          YieldWrap<Effect.Effect<infer _A, infer _E, infer R>>,
        ]
      ? R
      : never
>;
```

----------------------------------------

TITLE: Encoding Credential to CBOR Hex (TypeScript)
DESCRIPTION: Converts a Credential object into its CBOR hex string representation using the toCBOR function. This function utilizes a pre-configured encoder for performance. The example demonstrates encoding a ScriptHash credential.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Credential.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
import { Credential, ScriptHash } from "@lucid-evolution/experimental";
import assert from "assert";

const scriptHashCredential = ScriptHash.makeOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const cbor = Credential.toCBOR(scriptHashCredential);
assert(
  cbor === "8201581cc37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: Converting BlockHeaderHash to Bech32 (Safe) - TypeScript
DESCRIPTION: Converts a BlockHeaderHash instance to its Bech32 encoded string representation using a specified prefix. The operation is wrapped in an Effect for safe error handling with BlockHeaderHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockHeaderHash.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const toBech32: (
  instance: CML.BlockHeaderHash,
  prefix: string,
) => Effect.Effect<string, BlockHeaderHashError>;
```

----------------------------------------

TITLE: Convert AuxiliaryData to CBOR Hex (Effect) - TypeScript
DESCRIPTION: This method converts an instance of CML.AuxiliaryData into its CBOR hexadecimal string representation. It returns an Effect which may contain the resulting string or an AuxiliaryDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_32

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.AuxiliaryData,
) => Effect.Effect<string, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Serializing CostModels to CBOR Bytes TypeScript
DESCRIPTION: Method to serialize a CostModels instance into CBOR bytes. Returns an Effect containing the Uint8Array of bytes or a CostModelsError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CostModels.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.CostModels,
) => Effect.Effect<Uint8Array, CostModelsError>;
```

----------------------------------------

TITLE: Getting previous hash from HeaderBody in TypeScript
DESCRIPTION: Retrieves the hash of the previous block header from a CML.HeaderBody instance. This method returns an Effect.Effect wrapping a CML.BlockHeaderHash or undefined, handling potential HeaderBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/HeaderBody.ts.md#_snippet_15

LANGUAGE: typescript
CODE:
```
export declare const prevHash: (
  instance: CML.HeaderBody,
) => Effect.Effect<CML.BlockHeaderHash | undefined, HeaderBodyError>;
```

----------------------------------------

TITLE: Deserializing EnterpriseAddress from Bytes (TypeScript)
DESCRIPTION: Creates an EnterpriseAddress from a byte array (Uint8Array). This function returns an Effect that can potentially yield KeyHash or ScriptHash effects and may fail with errors related to KeyHash or ScriptHash creation.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/EnterpriseAddress.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const fromBytes: (
  bytes: Uint8Array,
) => Effect.Effect<
  EnterpriseAddress,
  [
    | YieldWrap<Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>>
    | YieldWrap<
        Effect.Effect<ScriptHash.ScriptHash, ScriptHash.ScriptHashError, never>
      >,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>
            >
          | YieldWrap<
              Effect.Effect<
                ScriptHash.ScriptHash,
                ScriptHash.ScriptHashError,
                never
              >
            >,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer E, infer _R>>]
      ? E
      : never,
  [
    | YieldWrap<Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>>
    | YieldWrap<
        Effect.Effect<ScriptHash.ScriptHash, ScriptHash.ScriptHashError, never>
      >,
  ] extends [never]
    ? never
    : [
          | YieldWrap<
              Effect.Effect<KeyHash.KeyHash, KeyHash.KeyHashError, never>
            >
          | YieldWrap<
              Effect.Effect<
                ScriptHash.ScriptHash,
                ScriptHash.ScriptHashError,
                never
              >
            >,
        ] extends [YieldWrap<Effect.Effect<infer _A, infer _E, infer R>>]
      ? R
      : never
>;
```

----------------------------------------

TITLE: Setting TTL for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the setTtl method of TransactionBuilder. This method sets the time-to-live (TTL) for the transaction and returns an Effect indicating completion (void) or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_41

LANGUAGE: TypeScript
CODE:
```
export declare const setTtl: (
  instance: CML.TransactionBuilder,
  ttl: bigint,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Select Wallet from Wallet API - Lucid Evolution - TypeScript
DESCRIPTION: Selects a wallet by providing a `WalletApi` instance, typically obtained from a CIP-30 compliant browser wallet. This allows the `lucid` instance to interact with the external wallet provider.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/core-concepts/wallet-management.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
const walletApi: WalletApi = externalWalletApi;
lucid.selectWallet.fromAPI(walletApi);
```

----------------------------------------

TITLE: Convert to CborBytes (Effect) - TypeScript
DESCRIPTION: Serializes the CIP25 metadata details instance into CBOR bytes, wrapped in an Effect for handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25MetadataDetails.ts.md#_snippet_18

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.CIP25MetadataDetails,
) => Effect.Effect<Uint8Array, CIP25MetadataDetailsError>;
```

----------------------------------------

TITLE: Constructing TransactionBody from CBOR Bytes (Effect)
DESCRIPTION: This static method constructs a TransactionBody instance from its CBOR byte representation. It returns an Effect, indicating that the operation may fail with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.TransactionBody, TransactionBodyError>;
```

----------------------------------------

TITLE: Convert AuxiliaryData to JS Value (Effect) - TypeScript
DESCRIPTION: This method converts an instance of CML.AuxiliaryData into a standard JavaScript value representation. It returns an Effect which may contain the resulting value or an AuxiliaryDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_33

LANGUAGE: typescript
CODE:
```
export declare const toJsValue: (
  instance: CML.AuxiliaryData,
) => Effect.Effect<any, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Convert NativeScript to CBOR Bytes (Effect)
DESCRIPTION: Converts a CML.NativeScript instance into its CBOR byte representation. Returns an Effect that resolves to Uint8Array or fails with NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_31

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.NativeScript,
) => Effect.Effect<Uint8Array, NativeScriptError>;
```

----------------------------------------

TITLE: Creating CML Transaction from CBOR Hex (Safe) - TypeScript
DESCRIPTION: Deserializes a CML Transaction from its CBOR hexadecimal string representation. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Transaction, TransactionError>;
```

----------------------------------------

TITLE: Constructing RedeemerVal with Effect (TypeScript)
DESCRIPTION: Creates a new RedeemerVal instance from PlutusData and execution units. This static method is wrapped in an Effect, indicating it may fail and return a RedeemerValError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: (
  data: CML.PlutusData,
  exUnits: CML.ExUnits,
) => Effect.Effect<CML.RedeemerVal, RedeemerValError>;
```

----------------------------------------

TITLE: Serializing Constitution to CBOR Hex (Effect)
DESCRIPTION: Method toCborHex of Constitution. Serializes a Constitution instance into its CBOR hexadecimal string representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Constitution.ts.md#_snippet_15

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.Constitution,
) => Effect.Effect<string, ConstitutionError>;
```

----------------------------------------

TITLE: Serializing NoConfidence to JSON (Effect) - TypeScript
DESCRIPTION: Serializes a NoConfidence instance into a JSON string using the Effect system. Takes a CML.NoConfidence instance. Returns an Effect resolving to a JSON string or failing with NoConfidenceError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NoConfidence.ts.md#_snippet_16

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.NoConfidence,
) => Effect.Effect<string, NoConfidenceError>;
```

----------------------------------------

TITLE: Creating SpendingData from Public Key in TypeScript
DESCRIPTION: Static method `newSpendingDataPubKey` of `SpendingData`. Creates a new `CML.SpendingData` instance from a `CML.Bip32PublicKey`, wrapped in an `Effect.Effect` for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SpendingData.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const newSpendingDataPubKey: (
  pubkey: CML.Bip32PublicKey,
) => Effect.Effect<CML.SpendingData, SpendingDataError>;
```

----------------------------------------

TITLE: Getting Canonical CBOR Bytes of PlutusV3Script
DESCRIPTION: Method to get the canonical CBOR byte representation of a PlutusV3Script instance. Returns an Effect that resolves to a Uint8Array or fails with a PlutusV3ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV3Script.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.PlutusV3Script,
) => Effect.Effect<Uint8Array, PlutusV3ScriptError>;
```

----------------------------------------

TITLE: Serialize DatumOption to Canonical CBOR Hex (TypeScript)
DESCRIPTION: Converts a DatumOption instance into its canonical CBOR hexadecimal representation using an Effect wrapper. It takes a CML.DatumOption instance and returns an Effect that resolves to a string or rejects with a DatumOptionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DatumOption.ts.md#_snippet_16

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.DatumOption,
) => Effect.Effect<string, DatumOptionError>;
```

----------------------------------------

TITLE: Verifying Signature with PublicKey (Effect) - TypeScript
DESCRIPTION: Verifies a signature against a given data payload using the CML.PublicKey instance. Returns an Effect that resolves to a boolean indicating verification success or failure, or fails with a PublicKeyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PublicKey.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const verify: (
  instance: CML.PublicKey,
  data: Uint8Array,
  signature: CML.Ed25519Signature,
) => Effect.Effect<boolean, PublicKeyError>;
```

----------------------------------------

TITLE: Deserializing TreasuryWithdrawalsAction from CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Creates a TreasuryWithdrawalsAction instance from a Uint8Array containing CBOR encoded data. Returns an Effect that may fail with TreasuryWithdrawalsActionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TreasuryWithdrawalsAction.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<
  CML.TreasuryWithdrawalsAction,
  TreasuryWithdrawalsActionError
>;
```

----------------------------------------

TITLE: Creating TransactionMetadatum from CBOR Bytes - CML/TypeScript
DESCRIPTION: Static method to deserialize a `TransactionMetadatum` instance from its CBOR byte representation. It returns an `Effect` that may yield the `TransactionMetadatum` or a `TransactionMetadatumError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.TransactionMetadatum, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Converting ScriptHash to Bech32 (Effect)
DESCRIPTION: Method to convert a ScriptHash instance to its Bech32 encoded string representation with a given prefix, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptHash.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const toBech32: (
  instance: CML.ScriptHash,
  prefix: string,
) => Effect.Effect<string, ScriptHashError>;
```

----------------------------------------

TITLE: Constructing VRFKeyHash from Hex (Effect)
DESCRIPTION: Static method fromHex of VRFKeyHash. Creates a VRFKeyHash instance from a hexadecimal string, returning an Effect that may fail with VRFKeyHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VRFKeyHash.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.VRFKeyHash, VRFKeyHashError>;
```

----------------------------------------

TITLE: Converting DatumHash to Bech32 (TypeScript)
DESCRIPTION: Method toBech32 of DatumHash. Converts a DatumHash instance to a Bech32 encoded string with a specified prefix, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/DatumHash.ts.md#_snippet_8

LANGUAGE: typescript
CODE:
```
export declare const toBech32: (
  instance: CML.DatumHash,
  prefix: string,
) => Effect.Effect<string, DatumHashError>;
```

----------------------------------------

TITLE: Creating Stake Registration Certificate in TypeScript
DESCRIPTION: Creates a new stake registration certificate. Requires the stake credential (CML.Credential), returning an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const newStakeRegistration: (
  stakeCredential: CML.Credential,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Getting Block Body Hash from HeaderBody (Effect)
DESCRIPTION: Method to retrieve the block body hash from a HeaderBody instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/HeaderBody.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const blockBodyHash: (
  instance: CML.HeaderBody,
) => Effect.Effect<CML.BlockBodyHash, HeaderBodyError>;
```

----------------------------------------

TITLE: Define Selected Redeemer Builder (TypeScript)
DESCRIPTION: Defines a RedeemerBuilder of kind 'selected'. This builder takes a list of selected input indices and uses the provided `makeRedeemer` function to generate the redeemer data. The example `makeRedeemer` maps input indices to their corresponding output indices. This kind is versatile and can be used for Spend, Mint, or Withdraw script purposes.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/redeemer-indexing.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
const redeemer: RedeemerBuilder = {
    kind: "selected",
    makeRedeemer: (inputIdxs: bigint[]) => {
        const tupleList = inputIdxs.map((inputIdx, i) => [inputIdx, BigInt(i)]); // List<(inputIdx, outputIdx)>
        return Data.to(tupleList);
    },
    inputs: scriptInputs,
};
```

----------------------------------------

TITLE: Create AuxiliaryDataHash from Bech32 CML TypeScript
DESCRIPTION: Static method to create an AuxiliaryDataHash instance from a Bech32 encoded string. Returns an Effect that may fail with AuxiliaryDataHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryDataHash.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromBech32: (
  bech32Str: string,
) => Effect.Effect<CML.AuxiliaryDataHash, AuxiliaryDataHashError>;
```

----------------------------------------

TITLE: Setting exUnitPrices
DESCRIPTION: Method to set the execution unit prices on the TransactionBuilderConfigBuilder instance. Takes the builder instance and a CML.ExUnitPrices object. Returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilderConfigBuilder.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const exUnitPrices: (
  instance: CML.TransactionBuilderConfigBuilder,
  _exUnitPrices: CML.ExUnitPrices,
) => Effect.Effect<
  CML.TransactionBuilderConfigBuilder,
  TransactionBuilderConfigBuilderError
>;
```

----------------------------------------

TITLE: Setting collateralPercentage
DESCRIPTION: Method to set the collateral percentage on the TransactionBuilderConfigBuilder instance. Takes the builder instance and a number value. Returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilderConfigBuilder.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const collateralPercentage: (
  instance: CML.TransactionBuilderConfigBuilder,
  _collateralPercentage: number,
) => Effect.Effect<
  CML.TransactionBuilderConfigBuilder,
  TransactionBuilderConfigBuilderError
>;
```

----------------------------------------

TITLE: Deriving Minting Policy ID (Lucid, TypeScript)
DESCRIPTION: This simple snippet shows how to obtain the unique policy ID associated with a specific minting policy script using the mintingPolicyToId function provided by Lucid. This ID is essential for referencing the assets minted under this policy.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/mint-burn-assets.mdx#_snippet_5

LANGUAGE: TypeScript
CODE:
```
const policyId = mintingPolicyToId(mintingPolicy);
```

----------------------------------------

TITLE: Get name (Effect) - TypeScript
DESCRIPTION: Retrieves the name of the CIP25 metadata details instance, wrapped in an Effect for handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25MetadataDetails.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const name: (
  instance: CML.CIP25MetadataDetails,
) => Effect.Effect<CML.CIP25String64, CIP25MetadataDetailsError>;
```

----------------------------------------

TITLE: Serializing TransactionInput to Canonical CBOR Bytes with Effect (Safe)
DESCRIPTION: Serializes the TransactionInput instance into its canonical CBOR byte representation, wrapped in an Effect for error handling. Canonical serialization ensures a consistent byte output.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInput.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.TransactionInput,
) => Effect.Effect<Uint8Array, TransactionInputError>;
```

----------------------------------------

TITLE: Calculating Minimum Fee for TransactionBuilder (TypeScript)
DESCRIPTION: Documents the minFee method of TransactionBuilder. This method calculates the minimum fee, taking a boolean for script calculation, and returns an Effect containing the fee as a bigint or a TransactionBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_32

LANGUAGE: TypeScript
CODE:
```
export declare const minFee: (
  instance: CML.TransactionBuilder,
  scriptCalulation: boolean,
) => Effect.Effect<bigint, TransactionBuilderError>;
```

----------------------------------------

TITLE: Convert PlutusData to Cardano Node Format - TypeScript
DESCRIPTION: Converts a PlutusData instance to the format expected by the Cardano node. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_26

LANGUAGE: typescript
CODE:
```
export declare const toCardanoNodeFormat: (
  instance: CML.PlutusData,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Converting Data to JSON (TypeScript)
DESCRIPTION: Provides a function `toJSON` to convert a Data value into its JSON string representation. The example demonstrates converting an integer Data value and shows the expected JSON output.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_34

LANGUAGE: TypeScript
CODE:
```
export declare const toJSON: (data: Data) => string;
```

LANGUAGE: TypeScript
CODE:
```
import { Data } from "@lucid-evolution/experimental";

const data = Data.mkInt(42n);
const json = Data.toJSON(data);
// '{"_tag":"Integer","integer":"42n"}'
```

----------------------------------------

TITLE: Constructing EnterpriseAddress with network and payment credential (Effect)
DESCRIPTION: Static method _new of EnterpriseAddress. Creates a new EnterpriseAddress from a network ID and a payment credential, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/EnterpriseAddress.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  network: number,
  payment: CML.Credential,
) => Effect.Effect<CML.EnterpriseAddress, EnterpriseAddressError>;
```

----------------------------------------

TITLE: Add Reference Input to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a reference input to the transaction builder. Requires the builder instance and the unspent transaction output to reference. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_11

LANGUAGE: typescript
CODE:
```
export declare const addReferenceInput: (
  instance: CML.TransactionBuilder,
  utxo: CML.TransactionUnspentOutput,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Defining Constructor Interfaces (TypeScript)
DESCRIPTION: This snippet shows the definition of consistent interfaces (`Make`, `MakeOrThrow`, `FromBytes`, `ToBytes`) in `SerdeImpl.ts`. These interfaces enforce type safety and standardize the signatures for different types of constructor and serialization functions.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/code-style.md#_snippet_24

LANGUAGE: TypeScript
CODE:
```
// Define consistent interfaces for constructor functions in SerdeImpl.ts
export interface Make<T, E = never> {
  (input: string): Effect.Effect<T, E, never>;
}

export interface MakeOrThrow<T> {
  (input: string): T;
}

export interface FromBytes<T, E = never> {
  (bytes: Uint8Array): Effect.Effect<T, E, never>;
}

export interface ToBytes<T> {
  (value: T): Uint8Array;
}
```

----------------------------------------

TITLE: Getting TransactionInput by Index (Safe) - TypeScript
DESCRIPTION: Retrieves a CML.TransactionInput element from a TransactionInputList by index, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInputList.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const get: (
  instance: CML.TransactionInputList,
  index: number,
) => Effect.Effect<CML.TransactionInput, TransactionInputListError>;
```

----------------------------------------

TITLE: Building TransactionWitnessSet from Builder
DESCRIPTION: Finalizes the builder and constructs the complete TransactionWitnessSet. This method is wrapped in an Effect and may fail with a TransactionWitnessSetBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSetBuilder.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const build: (
  instance: CML.TransactionWitnessSetBuilder,
) => Effect.Effect<
  CML.TransactionWitnessSet,
  TransactionWitnessSetBuilderError
>;
```

----------------------------------------

TITLE: Getting TransactionMetadatum as Text (Effect)
DESCRIPTION: Method asText of TransactionMetadatum. Returns the metadatum as a string wrapped in an Effect, or undefined if the metadatum is not text.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const asText: (
  instance: CML.TransactionMetadatum,
) => Effect.Effect<string | undefined, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Constructing CML Header from JSON with Effect
DESCRIPTION: Deserializes a CML Header from a JSON string. The process is wrapped in an Effect to handle parsing errors and other potential issues.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Header.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Header, HeaderError>;
```

----------------------------------------

TITLE: Constructing RedeemerWitnessKey with Tag and Index (Effect)
DESCRIPTION: Creates a new RedeemerWitnessKey from a RedeemerTag and an index. Returns an Effect that resolves to the key or an RedeemerWitnessKeyError. Requires CML and Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerWitnessKey.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: (
  tag: CML.RedeemerTag,
  index: bigint,
) => Effect.Effect<CML.RedeemerWitnessKey, RedeemerWitnessKeyError>;
```

----------------------------------------

TITLE: Generating Extended Ed25519 PrivateKey (Effect)
DESCRIPTION: Generates a new random extended Ed25519 private key, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PrivateKey.ts.md#_snippet_4

LANGUAGE: typescript
CODE:
```
export declare const generateEd25519extended: () => Effect.Effect<
  CML.PrivateKey,
  PrivateKeyError
>;
```

----------------------------------------

TITLE: Accessing Transaction Outputs (Effect)
DESCRIPTION: This method retrieves the list of outputs from the TransactionBody instance. It returns an Effect, indicating the operation may fail.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_20

LANGUAGE: typescript
CODE:
```
export declare const outputs: (
  instance: CML.TransactionBody,
) => Effect.Effect<CML.TransactionOutputList, TransactionBodyError>;
```

----------------------------------------

TITLE: Constructing ExUnits with Effect (Safe)
DESCRIPTION: Static method `_new` of ExUnits. Creates a new ExUnits instance with specified memory and steps, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: (
  mem: bigint,
  steps: bigint,
) => Effect.Effect<CML.ExUnits, ExUnitsError>;
```

----------------------------------------

TITLE: Creating CML Transaction from JSON (Safe) - TypeScript
DESCRIPTION: Deserializes a CML Transaction from its JSON string representation. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Transaction, TransactionError>;
```

----------------------------------------

TITLE: Converting TransactionBody to JSON String (TypeScript)
DESCRIPTION: Converts a TransactionBody instance to a JSON string representation. This method is wrapped in an Effect for error handling. Returns a string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_47

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.TransactionBody,
) => Effect.Effect<string, TransactionBodyError>;
```

----------------------------------------

TITLE: Attach Metadata - Lucid Evolution - TypeScript
DESCRIPTION: Demonstrates how to attach arbitrary metadata to a transaction output using the `attachMetadata` method.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/pay-methods.mdx#_snippet_3

LANGUAGE: typescript
CODE:
```
const tx = await lucid
  .newTx()
  .pay.ToAddress("addr_test...", { lovelace: 5000000n })
  .attachMetadata(1, { msg: "Wen Midgard?" })
  .complete();

const signedTx = await tx.sign.withWallet().complete();
const txHash = await signedTx.submit();
```

----------------------------------------

TITLE: Serializing Vkeywitness to CBOR Bytes with Effect
DESCRIPTION: Serializes a Vkeywitness instance into its CBOR byte representation, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Vkeywitness.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.Vkeywitness,
) => Effect.Effect<Uint8Array, VkeywitnessError>;
```

----------------------------------------

TITLE: Serialize PlutusData to CBOR Bytes - TypeScript
DESCRIPTION: Serializes a PlutusData instance into its CBOR byte representation. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_27

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.PlutusData,
) => Effect.Effect<Uint8Array, PlutusDataError>;
```

----------------------------------------

TITLE: Getting Assets for Policy from CML MultiAsset (Effect)
DESCRIPTION: This method retrieves all assets and their quantities associated with a specific policy ID within a CML.MultiAsset instance. It returns an Effect resolving to a map of asset names to quantities or undefined if the policy is not found, or a MultiAssetError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const getAssets: (
  instance: CML.MultiAsset,
  key: CML.ScriptHash,
) => Effect.Effect<CML.MapAssetNameToCoin | undefined, MultiAssetError>;
```

----------------------------------------

TITLE: Creating StakeDelegation from JSON (TypeScript)
DESCRIPTION: Static method fromJson of StakeDelegation
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeDelegation.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.StakeDelegation, StakeDelegationError>;
```

----------------------------------------

TITLE: Create TransactionOutput from JSON - CML - TypeScript
DESCRIPTION: Deserializes a TransactionOutput from a JSON string. Takes a string containing the JSON representation. Returns an Effect that may fail with TransactionOutputError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.TransactionOutput, TransactionOutputError>;
```

----------------------------------------

TITLE: Hashing PlutusV1Script (TypeScript)
DESCRIPTION: Method to compute the hash of a PlutusV1Script instance. The hash is used to uniquely identify the script on the Cardano blockchain. Returns an Effect that may fail with PlutusV1ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV1Script.ts.md#_snippet_12

LANGUAGE: typescript
CODE:
```
export declare const hash: (
  instance: CML.PlutusV1Script,
) => Effect.Effect<CML.ScriptHash, PlutusV1ScriptError>;
```

----------------------------------------

TITLE: Serializing ExUnits to CBOR Hex with Effect (Safe)
DESCRIPTION: Method `toCborHex` of ExUnits. Serializes the ExUnits instance to CBOR as a hexadecimal string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_16

LANGUAGE: typescript
CODE:
```
export declare const toCborHex: (
  instance: CML.ExUnits,
) => Effect.Effect<string, ExUnitsError>;
```

----------------------------------------

TITLE: Serialize VotingProcedure to CBOR Bytes (Effect) - TypeScript
DESCRIPTION: Serializes a VotingProcedure instance into its CBOR byte representation. Returns an Effect that resolves to a Uint8Array or fails with a VotingProcedureError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VotingProcedure.ts.md#_snippet_13

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.VotingProcedure,
) => Effect.Effect<Uint8Array, VotingProcedureError>;
```

----------------------------------------

TITLE: Initializing VoteBuilder (Effect)
DESCRIPTION: Static method to create a new VoteBuilder instance wrapped in an Effect, which handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VoteBuilder.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.VoteBuilder,
  VoteBuilderError
>;
```

----------------------------------------

TITLE: Getting Total Collateral from TransactionBody (TypeScript)
DESCRIPTION: Retrieves the total collateral from a TransactionBody instance. This method is wrapped in an Effect for error handling. Returns a bigint or undefined.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_48

LANGUAGE: TypeScript
CODE:
```
export declare const totalCollateral: (
  instance: CML.TransactionBody,
) => Effect.Effect<bigint | undefined, TransactionBodyError>;
```

----------------------------------------

TITLE: Extract details from bech32 address using Effect - TypeScript
DESCRIPTION: Demonstrates how to use the `fromBech32` function to parse a bech32 encoded Cardano address string. It returns an `Effect` which is then run synchronously to get the `AddressDetails` object. Asserts check the address tag, network ID, and the original bech32 and hex representations. Requires `@lucid-evolution/experimental` and `effect`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/AddressDetails.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
import { AddressDetails } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = AddressDetails.fromBech32(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const details = Effect.runSync(effect);
assert(details._tag === "BaseAddress");
assert(details.networkId === 1);
assert(
  details.address.bech32 ===
    "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
assert(typeof details.address.hex === "string");
```

----------------------------------------

TITLE: Creating List Data Type (Lucid Evolution, TypeScript)
DESCRIPTION: Creates a Plutus Data List type from an array of Data elements. This function is used to represent ordered sequences of Data elements. It accepts a readonly array of Data elements and returns a List object.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const mkList: <const T extends Data>(
  list: readonly T[],
) => List<T>;
```

LANGUAGE: typescript
CODE:
```
import { Data } from "@lucid-evolution/experimental";

// Create a list with multiple elements of the same type
const integerList = Data.mkList([Data.mkInt(42n), Data.mkInt(100n)]);

// Create a list with a single element
const singleList = Data.mkList([Data.mkInt(42n)]);

// Create a mixed list with different element types
const mixedList = Data.mkList([Data.mkInt(42n), Data.mkByte("deadbeef")]);
```

----------------------------------------

TITLE: Using TSchema.Boolean in TypeScript
DESCRIPTION: Illustrates the TSchema.Boolean schema for boolean values, which maps false to Plutus Data constructor index 0 and true to index 1. The example demonstrates encoding and decoding boolean values and verifies their Plutus Data and CBOR representations.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const BoolSchema = TSchema.Boolean;
type BoolType = typeof BoolSchema.Type; // boolean

const encoded = Data.encodeDataOrThrow(true, BoolSchema);
assert(encoded.index === 1n);
assert(encoded.fields.length === 0);

const decoded = Data.decodeDataOrThrow(encoded, BoolSchema);
assert(decoded === true);

const falseEncoded = Data.encodeDataOrThrow(false, BoolSchema);
assert(falseEncoded.index === 0n);
assert(falseEncoded.fields.length === 0);

const falseDecoded = Data.decodeDataOrThrow(falseEncoded, BoolSchema);
assert(falseDecoded === false);

// CBOR encoding and decoding
const trueCbor = Data.encodeCBOROrThrow(true, BoolSchema);
assert(trueCbor === "d87a80");

const falseCbor = Data.encodeCBOROrThrow(false, BoolSchema);
assert(falseCbor === "d87980");

const trueFromCBOR = Data.decodeCBOROrThrow(trueCbor, BoolSchema);
assert(trueFromCBOR === true);

const falseFromCBOR = Data.decodeCBOROrThrow(falseCbor, BoolSchema);
assert(falseFromCBOR === false);
```

----------------------------------------

TITLE: Using Tuple Schema for Encoding/Decoding (TypeScript)
DESCRIPTION: Provides an example of defining a tuple schema using `TSchema.Tuple`. It shows how to encode a JavaScript array into Plutus Data (represented as a List) and CBOR, and then decode them back, including assertions to verify the results. Requires `@lucid-evolution/experimental` and `assert`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/TSchema.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
import { TSchema, Data } from "@lucid-evolution/experimental";
import assert from "assert";

const Token = TSchema.Tuple([
  TSchema.ByteArray,
  TSchema.Integer,
  TSchema.Boolean,
]);
type TokenType = typeof Token.Type; // [string, bigint, boolean]

const input = ["deadbeef", 1000n, true];
const encoded = Data.encodeDataOrThrow(input, Token);
assert(encoded._tag === "List");
assert(encoded.list.length === 3);
assert(Data.isEqual(encoded.list[0], Data.mkByte("deadbeef")));
assert(Data.isEqual(encoded.list[1], Data.mkInt(1000n)));
assert(Data.isEqual(encoded.list[2], Data.mkConstr(1n, [])));

const decoded = Data.decodeDataOrThrow(encoded, Token);
assert(Array.isArray(decoded));
assert(decoded.length === 3);
assert(decoded[0] === "deadbeef");
assert(decoded[1] === 1000n);
assert(decoded[2] === true);

// CBOR encoding and decoding
const cborHex = Data.encodeCBOROrThrow(input, Token);
assert(cborHex === "9f44deadbeef1903e8d87a80ff");

const decodedFromCBOR = Data.decodeCBOROrThrow(cborHex, Token);
assert(Array.isArray(decodedFromCBOR));
assert(decodedFromCBOR.length === 3);
assert(decodedFromCBOR[0] === "deadbeef");
assert(decodedFromCBOR[1] === 1000n);
assert(decodedFromCBOR[2] === true);
```

----------------------------------------

TITLE: Getting All Values from MetadatumMap (Safe)
DESCRIPTION: Method to retrieve a list of values associated with a specific key from a MetadatumMap instance, wrapped in an Effect for safe error handling. Returns undefined if the key is not found.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MetadatumMap.ts.md#_snippet_5

LANGUAGE: typescript
CODE:
```
export declare const getAll: (
  instance: CML.MetadatumMap,
  key: CML.TransactionMetadatum,
) => Effect.Effect<CML.TransactionMetadatumList | undefined, MetadatumMapError>;
```

----------------------------------------

TITLE: Creating AddrAttributes (Effect)
DESCRIPTION: Creates a new, empty instance of AddrAttributes within an Effect context. This is the safe way to initialize the attributes.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddrAttributes.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.AddrAttributes,
  AddrAttributesError
>;
```

----------------------------------------

TITLE: Constructing Rational with Effect (new)
DESCRIPTION: This static method creates a new Rational instance from a numerator and a denominator. It returns an Effect, which handles potential errors during construction.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Rational.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: (
  numerator: bigint,
  denominator: bigint,
) => Effect.Effect<CML.Rational, RationalError>;
```

----------------------------------------

TITLE: Get Reference Inputs - TransactionBody - TypeScript
DESCRIPTION: Retrieves the list of reference inputs from a TransactionBody instance. Returns an Effect that resolves to a CML.TransactionInputList or undefined, or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_22

LANGUAGE: TypeScript
CODE:
```
export declare const referenceInputs: (
  instance: CML.TransactionBody,
) => Effect.Effect<CML.TransactionInputList | undefined, TransactionBodyError>;
```

----------------------------------------

TITLE: Constructing CML PolicyIdList (Effect)
DESCRIPTION: Static method to create a new instance of CML.PolicyIdList, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PolicyIdList.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.PolicyIdList,
  PolicyIdListError
>;
```

----------------------------------------

TITLE: Constructing Sancho Testnet NetworkInfo (Effect)
DESCRIPTION: Static method to create a NetworkInfo instance configured for the Cardano Sancho testnet. Returns an Effect that resolves to a NetworkInfo instance or a NetworkInfoError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NetworkInfo.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const sanchoTestnet: () => Effect.Effect<
  CML.NetworkInfo,
  NetworkInfoError
>;
```

----------------------------------------

TITLE: Constructing Preview NetworkInfo (Effect)
DESCRIPTION: Static method to create a NetworkInfo instance configured for the Cardano preview testnet. Returns an Effect that resolves to a NetworkInfo instance or a NetworkInfoError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NetworkInfo.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const preview: () => Effect.Effect<
  CML.NetworkInfo,
  NetworkInfoError
>;
```

----------------------------------------

TITLE: Converting TransactionOutput to Canonical CBOR Bytes (TypeScript)
DESCRIPTION: Method toCanonicalCborBytes of TransactionOutput. Serializes the instance to canonical CBOR bytes, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutput.ts.md#_snippet_23

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.TransactionOutput,
) => Effect.Effect<Uint8Array, TransactionOutputError>;
```

----------------------------------------

TITLE: Creating PlutusData from JSON (Safe) - TypeScript
DESCRIPTION: Creates a PlutusData object from a JSON string. This function returns an Effect, allowing for error handling via the PlutusDataError type. Requires CML and Effect libraries.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.PlutusData, PlutusDataError>;
```

----------------------------------------

TITLE: Calculate Fee for Output with TransactionBuilder (TypeScript)
DESCRIPTION: Calculates the fee associated with a specific output added to the transaction builder. Requires the builder instance and the single output builder result. Returns an Effect containing the fee as a bigint or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const feeForOutput: (
  instance: CML.TransactionBuilder,
  builder: CML.SingleOutputBuilderResult,
) => Effect.Effect<bigint, TransactionBuilderError>;
```

----------------------------------------

TITLE: Converting Address to JSON String (Effect)
DESCRIPTION: Converts a CML.Address instance to its JSON string representation using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_24

LANGUAGE: ts
CODE:
```
export declare const toJson: (
  instance: CML.Address,
) => Effect.Effect<string, AddressError>;
```

----------------------------------------

TITLE: Get Deposit from TransactionBuilder (TypeScript)
DESCRIPTION: Retrieves the total deposit amount required for the transaction being built. Requires the builder instance. Returns an Effect containing the deposit as a bigint or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_23

LANGUAGE: typescript
CODE:
```
export declare const getDeposit: (
  instance: CML.TransactionBuilder,
) => Effect.Effect<bigint, TransactionBuilderError>;
```

----------------------------------------

TITLE: Get PlutusData as List - TypeScript
DESCRIPTION: Attempts to cast a PlutusData instance to a PlutusDataList. The operation is wrapped in an Effect, which can fail with a PlutusDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusData.ts.md#_snippet_20

LANGUAGE: typescript
CODE:
```
export declare const asList: (
  instance: CML.PlutusData,
) => Effect.Effect<CML.PlutusDataList | undefined, PlutusDataError>;
```

----------------------------------------

TITLE: Add Vote to TransactionBuilder (TypeScript)
DESCRIPTION: Adds a governance vote to the transaction builder. Requires the builder instance and the result of a vote builder. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilder.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const addVote: (
  instance: CML.TransactionBuilder,
  result: CML.VoteBuilderResult,
) => Effect.Effect<void, TransactionBuilderError>;
```

----------------------------------------

TITLE: Creating CIP36RegistrationCbor from JSON (Effect)
DESCRIPTION: Static method to parse a JSON string into a CIP36RegistrationCbor instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP36RegistrationCbor.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.CIP36RegistrationCbor, CIP36RegistrationCborError>;
```

----------------------------------------

TITLE: Converting TransactionHash to Bech32 (TypeScript)
DESCRIPTION: Method to convert a CML.TransactionHash instance to a Bech32 encoded string with a specified prefix. Returns an Effect that can fail with TransactionHashError, ensuring conversion errors are handled.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionHash.ts.md#_snippet_8

LANGUAGE: typescript
CODE:
```
export declare const toBech32: (
  instance: CML.TransactionHash,
  prefix: string,
) => Effect.Effect<string, TransactionHashError>;
```

----------------------------------------

TITLE: Constructing CIP25String64 from CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Creates a new CIP25String64 instance by deserializing CBOR encoded bytes. The operation is wrapped in an Effect for safe error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25String64.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.CIP25String64, CIP25String64Error>;
```

----------------------------------------

TITLE: Freeing PlutusScript Instance (TypeScript)
DESCRIPTION: Frees the memory associated with a PlutusScript instance, returning an Effect that completes successfully or fails with PlutusScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusScript.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const free: (
  instance: CML.PlutusScript,
) => Effect.Effect<void, PlutusScriptError>;
```

----------------------------------------

TITLE: Set Validity Interval Start - TransactionBody - TypeScript
DESCRIPTION: Sets the validity interval start slot for a TransactionBody instance. Takes the instance and the bigint slot number as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_39

LANGUAGE: TypeScript
CODE:
```
export declare const setValidityIntervalStart: (
  instance: CML.TransactionBody,
  validityIntervalStart: bigint,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: Convert to JavaScript Value (Effect) CIP36DelegationDistribution TypeScript
DESCRIPTION: Converts a CIP36 delegation distribution instance to a JavaScript value representation, wrapped in an Effect. Returns any on success or a CIP36DelegationDistributionError on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP36DelegationDistribution.ts.md#_snippet_19

LANGUAGE: TypeScript
CODE:
```
export declare const toJsValue: (
  instance: CML.CIP36DelegationDistribution,
) => Effect.Effect<any, CIP36DelegationDistributionError>;
```

----------------------------------------

TITLE: Getting NativeScript Kind - TypeScript
DESCRIPTION: Retrieves the kind (NativeScriptKind) of a NativeScript instance. Returns an Effect that resolves to the script kind or fails with a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_28

LANGUAGE: ts
CODE:
```
export declare const kind: (
  instance: CML.NativeScript,
) => Effect.Effect<CML.NativeScriptKind, NativeScriptError>;
```

----------------------------------------

TITLE: Converting PublicKey to Bech32 (Effect) - TypeScript
DESCRIPTION: Converts a CML.PublicKey instance into its Bech32 encoded string representation. Returns an Effect that resolves to the Bech32 string or fails with a PublicKeyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PublicKey.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const toBech32: (
  instance: CML.PublicKey,
) => Effect.Effect<string, PublicKeyError>;
```

----------------------------------------

TITLE: Constructing ExUnits from JSON with Effect (Safe)
DESCRIPTION: Static method `fromJson` of ExUnits. Deserializes ExUnits from a JSON string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnits.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.ExUnits, ExUnitsError>;
```

----------------------------------------

TITLE: Parsing OperationalCert from JSON with CML TypeScript
DESCRIPTION: This static method parses a JSON string representing an OperationalCert. It returns an Effect that resolves to the OperationalCert instance or an OperationalCertError if parsing fails.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/OperationalCert.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.OperationalCert, OperationalCertError>;
```

----------------------------------------

TITLE: Serializing BlockBodyHash to Raw Bytes (TypeScript)
DESCRIPTION: Method toRawBytes of BlockBodyHash. Serializes a BlockBodyHash instance to a Uint8Array of raw bytes, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockBodyHash.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const toRawBytes: (
  instance: CML.BlockBodyHash,
) => Effect.Effect<Uint8Array, BlockBodyHashError>;
```

----------------------------------------

TITLE: Get Delegation Info - Lucid TypeScript
DESCRIPTION: Retrieves the current delegation status and accumulated rewards for the wallet's stake key. This information is often needed before withdrawing rewards.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/register-stake.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
const delegation = await lucid.wallet().getDelegation();
```

----------------------------------------

TITLE: Setting Derivation Path (Effect)
DESCRIPTION: Sets the derivation path on an AddrAttributes instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddrAttributes.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const setDerivationPath: (
  instance: CML.AddrAttributes,
  derivationPath: CML.HDAddressPayload,
) => Effect.Effect<void, AddrAttributesError>;
```

----------------------------------------

TITLE: Constructing VRFVkey from Raw Bytes (Effect) - TypeScript
DESCRIPTION: Creates a VRFVkey instance from raw bytes using the Effect wrapper for error handling. This static method returns an Effect that resolves to a CML.VRFVkey on success or fails with a VRFVkeyError. It requires a Uint8Array containing the raw key bytes as input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/VRFVkey.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromRawBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.VRFVkey, VRFVkeyError>;
```

----------------------------------------

TITLE: Constructing RewardAddress from JSON string (Effect)
DESCRIPTION: Static method fromJson of RewardAddress. Parses a JSON string representation into a CML.RewardAddress instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RewardAddress.ts.md#_snippet_2

LANGUAGE: ts
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.RewardAddress, RewardAddressError>;
```

----------------------------------------

TITLE: Getting Payment Credential with Effect
DESCRIPTION: Retrieves the payment credential from a CML BaseAddress instance. This operation is wrapped in an Effect for handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BaseAddress.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const payment: (
  instance: CML.BaseAddress,
) => Effect.Effect<CML.Credential, BaseAddressError>;
```

----------------------------------------

TITLE: Setting Asset Quantity in Mint with Effect in CML TypeScript
DESCRIPTION: This signature defines a method to set or update the quantity of a specific asset under a given policy ID in a Mint instance. It returns the previous quantity or undefined wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Mint.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const set: (
  instance: CML.Mint,
  policyId: CML.ScriptHash,
  asset: CML.AssetName,
  value: bigint,
) => Effect.Effect<bigint | undefined, MintError>;
```

----------------------------------------

TITLE: Getting Length of PlutusV1ScriptList (Effect)
DESCRIPTION: Returns the number of elements in the PlutusV1ScriptList within an Effect context, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV1ScriptList.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const len: (
  instance: CML.PlutusV1ScriptList,
) => Effect.Effect<number, PlutusV1ScriptListError>;
```

----------------------------------------

TITLE: Creating KeyHash from CBOR Bytes in TypeScript
DESCRIPTION: Creates a KeyHash instance from CBOR bytes (Uint8Array). This function returns an Effect, allowing for structured error handling using the Effect library. It depends on @lucid-evolution/experimental, effect, and assert.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/KeyHash.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const fromCBORBytes: SerdeImpl.FromCBORBytes<
  KeyHash,
  CBOR.CBORError | KeyHashError
>;
```

LANGUAGE: TypeScript
CODE:
```
import { KeyHash, Bytes } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const bytes = Bytes.fromHexOrThrow(
  "581cc37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const keyHashEffect = KeyHash.fromCBORBytes(bytes);
const keyHash = Effect.runSync(keyHashEffect);
assert(keyHash._tag === "KeyHash");
assert(
  keyHash.hash === "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
```

----------------------------------------

TITLE: Converting BlockHeaderHash to Raw Bytes (Safe) - TypeScript
DESCRIPTION: Converts a BlockHeaderHash instance to a Uint8Array containing its raw byte representation. The operation is wrapped in an Effect for safe error handling with BlockHeaderHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockHeaderHash.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const toRawBytes: (
  instance: CML.BlockHeaderHash,
) => Effect.Effect<Uint8Array, BlockHeaderHashError>;
```

----------------------------------------

TITLE: Constructing RedeemerSetBuilder with Effect TypeScript
DESCRIPTION: Creates a new instance of the CML.RedeemerSetBuilder using an Effect wrapper, which handles potential errors. Returns an Effect that resolves to a RedeemerSetBuilder instance or a RedeemerSetBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerSetBuilder.ts.md#_snippet_0

LANGUAGE: typescript
CODE:
```
export declare const _new: () => Effect.Effect<
  CML.RedeemerSetBuilder,
  RedeemerSetBuilderError
>;
```

----------------------------------------

TITLE: Set Datum on Builder (Effect) - TypeScript
DESCRIPTION: Method to set datum (CML.DatumOption) for the transaction output. It returns an Effect resolving to the updated builder or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputBuilder.ts.md#_snippet_7

LANGUAGE: TypeScript
CODE:
```
export declare const withData: (
  instance: CML.TransactionOutputBuilder,
  datum: CML.DatumOption,
) => Effect.Effect<CML.TransactionOutputBuilder, TransactionOutputBuilderError>;
```

----------------------------------------

TITLE: Create CML Script from Native Script (TypeScript)
DESCRIPTION: Static method to create a CML Script instance from a CML NativeScript. Returns an Effect that can fail with a ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const newNative: (
  script: CML.NativeScript,
) => Effect.Effect<CML.Script, ScriptError>;
```

----------------------------------------

TITLE: Serialize Redeemers to JSON - TypeScript
DESCRIPTION: Serializes the CML.Redeemers instance into a JSON string representation, wrapped in an Effect. Returns a string.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Redeemers.ts.md#_snippet_21

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.Redeemers,
) => Effect.Effect<string, RedeemersError>;
```

----------------------------------------

TITLE: Subtracting CML MultiAssets (Clamped, Effect)
DESCRIPTION: This method performs a clamped subtraction of one CML.MultiAsset from another. Quantities that would result in a negative value are clamped to zero. It returns an Effect wrapping the resulting CML.MultiAsset or a MultiAssetError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/MultiAsset.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const clampedSub: (
  instance: CML.MultiAsset,
  rhs: CML.MultiAsset,
) => Effect.Effect<CML.MultiAsset, MultiAssetError>;
```

----------------------------------------

TITLE: Adding All Required Witnesses to CML RequiredWitnessSet (Effect)
DESCRIPTION: Adds all requirements from one CML.RequiredWitnessSet instance to another, wrapped in an Effect for error handling. This merges the required witnesses from the source into the target instance.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RequiredWitnessSet.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const addAll: (
  instance: CML.RequiredWitnessSet,
  requirements: CML.RequiredWitnessSet,
) => Effect.Effect<void, RequiredWitnessSetError>;
```

----------------------------------------

TITLE: Convert ConstrPlutusData to JS Value in TypeScript
DESCRIPTION: This method attempts to convert a `CML.ConstrPlutusData` instance into a standard JavaScript value. It returns an `Effect` that resolves to `any` on success or a `ConstrPlutusDataError` on failure. This provides a convenient way to inspect the data structure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConstrPlutusData.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const toJsValue: (
  instance: CML.ConstrPlutusData,
) => Effect.Effect<any, ConstrPlutusDataError>;
```

----------------------------------------

TITLE: Deserializing ParameterChangeAction from CBOR Bytes (Effect) - TypeScript
DESCRIPTION: Deserializes a ParameterChangeAction instance from a Uint8Array containing its CBOR representation. Returns an Effect that resolves to the action or fails with a ParameterChangeActionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ParameterChangeAction.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.ParameterChangeAction, ParameterChangeActionError>;
```

----------------------------------------

TITLE: Converting RewardAddress to JSON string (Effect)
DESCRIPTION: Method toJson of RewardAddress. Converts a CML.RewardAddress instance into its JSON string representation, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RewardAddress.ts.md#_snippet_12

LANGUAGE: ts
CODE:
```
export declare const toJson: (
  instance: CML.RewardAddress,
) => Effect.Effect<string, RewardAddressError>;
```

----------------------------------------

TITLE: Creating TransactionMetadatum from Map - CML/TypeScript
DESCRIPTION: Static method to create a `TransactionMetadatum` instance representing a map of metadata elements. It takes a `CML.MetadatumMap` and returns an `Effect` that may yield the `TransactionMetadatum` or a `TransactionMetadatumError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const newMap: (
  map: CML.MetadatumMap,
) => Effect.Effect<CML.TransactionMetadatum, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Deriving Child Bip32PublicKey (Effect)
DESCRIPTION: Derives a child Bip32PublicKey from a parent instance using a given index. This operation is wrapped in an Effect, which can fail with a Bip32PublicKeyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Bip32PublicKey.ts.md#_snippet_6

LANGUAGE: typescript
CODE:
```
export declare const derive: (
  instance: CML.Bip32PublicKey,
  index: number,
) => Effect.Effect<CML.Bip32PublicKey, Bip32PublicKeyError>;
```

----------------------------------------

TITLE: Creating Anchor from JSON String (Safe)
DESCRIPTION: Static method to deserialize an Anchor instance from its JSON string representation, returning an Effect that may contain an AnchorError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Anchor.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Anchor, AnchorError>;
```

----------------------------------------

TITLE: Create CML Script from JSON (TypeScript)
DESCRIPTION: Static method to create a CML Script instance from its JSON string representation. Returns an Effect that can fail with a ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.Script, ScriptError>;
```

----------------------------------------

TITLE: Constructing GenesisDelegateHash from Raw Bytes (Effect)
DESCRIPTION: Static method fromRawBytes of GenesisDelegateHash. Creates a GenesisDelegateHash from a Uint8Array of raw bytes, returning an Effect that may fail with GenesisDelegateHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/GenesisDelegateHash.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromRawBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.GenesisDelegateHash, GenesisDelegateHashError>;
```

----------------------------------------

TITLE: Check BaseAddress equality (TypeScript)
DESCRIPTION: Compares two BaseAddress instances for equality. Returns a boolean indicating whether the two addresses are identical.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/BaseAddress.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const equals: (a: BaseAddress, b: BaseAddress) => boolean;
```

LANGUAGE: TypeScript
CODE:
```
import { BaseAddress, KeyHash } from "@lucid-evolution/experimental";
import assert from "assert";

// Create credentials
const paymentKeyHash = KeyHash.makeOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const stakeKeyHash = KeyHash.makeOrThrow(
  "530245ff0704032c031302cf01fb06010521a7fd024404010004f814",
);

// Create two identical addresses
const address1 = BaseAddress.makeOrThrow(0, paymentKeyHash, stakeKeyHash);
const address2 = BaseAddress.makeOrThrow(0, paymentKeyHash, stakeKeyHash);
const address3 = BaseAddress.makeOrThrow(1, paymentKeyHash, stakeKeyHash);

assert(BaseAddress.equals(address1, address2) === true);
assert(BaseAddress.equals(address1, address3) === false);
```

----------------------------------------

TITLE: Example Usage of fromBech32 Function (TypeScript)
DESCRIPTION: Demonstrates how to use the `fromBech32` function to parse a Bech32 address. It uses `Effect.runSync` to execute the effect and asserts the type and possible values of the resulting header.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Header.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
import { Header } from "@lucid-evolution/experimental";
import { Effect } from "effect";
import assert from "assert";

const effect = Header.fromBech32(
  "addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3n0d3vllmyqwsx5wktcd8cc3sq835lu7drv2xwl2wywfgse35a3x",
);
const header = Effect.runSync(effect);
assert(typeof header === "number");
assert(header === 0 || header === 1); // typically 0 for testnet, 1 for mainnet
```

----------------------------------------

TITLE: Creating Stake Vote Registration and Delegation Certificate in TypeScript
DESCRIPTION: Creates a new stake vote registration and delegation certificate. Requires the stake credential (CML.Credential), the pool's Ed25519 key hash, the DRep (CML.DRep), and the deposit amount (bigint), returning an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const newStakeVoteRegDelegCert: (
  stakeCredential: CML.Credential,
  pool: CML.Ed25519KeyHash,
  dRep: CML.DRep,
  deposit: bigint,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Convert AssetName to JS Value (Effect)
DESCRIPTION: Converts an instance of CML.AssetName into a standard JavaScript value, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_19

LANGUAGE: typescript
CODE:
```
export declare const toJsValue: (
  instance: CML.AssetName,
) => Effect.Effect<any, AssetNameError>;
```

----------------------------------------

TITLE: Deserializing PoolMetadata from JSON String (Effect)
DESCRIPTION: Parses a JSON string to create a PoolMetadata instance. This static method is wrapped in an Effect to provide a safe interface for handling potential JSON parsing errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolMetadata.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.PoolMetadata, PoolMetadataError>;
```

----------------------------------------

TITLE: Get StakeCredential From StakeRegistration CML TypeScript
DESCRIPTION: Method to retrieve the stake credential from a StakeRegistration instance. Returns an Effect that may fail with a StakeRegistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeRegistration.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const stakeCredential: (
  instance: CML.StakeRegistration,
) => Effect.Effect<CML.Credential, StakeRegistrationError>;
```

----------------------------------------

TITLE: Creating StakeVoteRegDelegCert from JSON with CML in TypeScript
DESCRIPTION: This static method deserializes a StakeVoteRegDelegCert instance from its JSON string representation. The input is a string containing the JSON data. The operation is wrapped in an Effect, indicating it may fail during parsing.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeVoteRegDelegCert.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.StakeVoteRegDelegCert, StakeVoteRegDelegCertError>;
```

----------------------------------------

TITLE: Converting ScriptHash to Raw Bytes (Effect)
DESCRIPTION: Method to convert a ScriptHash instance to its raw byte representation as a Uint8Array, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptHash.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const toRawBytes: (
  instance: CML.ScriptHash,
) => Effect.Effect<Uint8Array, ScriptHashError>;
```

----------------------------------------

TITLE: Creating CIP25LabelMetadata from JSON with Effect
DESCRIPTION: Static method to deserialize a CIP25LabelMetadata instance from a JSON string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25LabelMetadata.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.CIP25LabelMetadata, CIP25LabelMetadataError>;
```

----------------------------------------

TITLE: Get Vkeywitness Public Key (Effect)
DESCRIPTION: Documents the `vkey` method for `Vkeywitness`, which extracts the public key using an `Effect` wrapper. Requires a `CML.Vkeywitness` instance. Returns an `Effect` that resolves to a `CML.PublicKey` or rejects with `VkeywitnessError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Vkeywitness.ts.md#_snippet_28

LANGUAGE: typescript
CODE:
```
export declare const vkey: (
  instance: CML.Vkeywitness,
) => Effect.Effect<CML.PublicKey, VkeywitnessError>;
```

----------------------------------------

TITLE: Serialize ProtocolVersion to Canonical CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Method to serialize a ProtocolVersion instance into its canonical CBOR byte representation. Returns an Effect that can fail with ProtocolVersionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolVersion.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.ProtocolVersion,
) => Effect.Effect<Uint8Array, ProtocolVersionError>;
```

----------------------------------------

TITLE: Creating ExUnitPrices from CBOR Hex with Effect
DESCRIPTION: Deserializes an ExUnitPrices instance from a hexadecimal string representing CBOR encoded data. Returns an Effect that resolves to the instance or an ExUnitPricesError on failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ExUnitPrices.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.ExUnitPrices, ExUnitPricesError>;
```

----------------------------------------

TITLE: Freeing AddressId Instance in TypeScript
DESCRIPTION: Method to free the memory associated with an AddressId instance. It returns an Effect, which handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressId.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const free: (
  instance: CML.AddressId,
) => Effect.Effect<void, AddressIdError>;
```

----------------------------------------

TITLE: Example Wallet UTxOs (TypeScript)
DESCRIPTION: Provides a simple example of an array representing UTxOs in a wallet, showing their amounts in lovelace. This structure is used to illustrate the coin selection process within the Evolution library.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/under-the-hood.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
[
  { amount: 3_000_000n }, // 3 ADA
  { amount: 10_000_000n }, // 10 ADA
  { amount: 1_000_000n }, // 1 ADA
];
```

----------------------------------------

TITLE: Constructing AssetName from UTF8 String (Safe)
DESCRIPTION: Static method to create an AssetName instance from a UTF8 encoded string. Returns an Effect that may fail with AssetNameError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_5

LANGUAGE: typescript
CODE:
```
export declare const fromStr: (
  utf8Str: string,
) => Effect.Effect<CML.AssetName, AssetNameError>;
```

----------------------------------------

TITLE: Serializing Certificate to Canonical CBOR Bytes in TypeScript
DESCRIPTION: Serializes a CML.Certificate instance into its canonical CBOR byte representation. Returns an Effect that resolves to a Uint8Array containing the bytes, handling potential CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_60

LANGUAGE: TypeScript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.Certificate,
) => Effect.Effect<Uint8Array, CertificateError>;
```

----------------------------------------

TITLE: Subtracting Values (Checked)
DESCRIPTION: Method to subtract one Value instance from another, performing checked arithmetic and returning the result wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const checkedSub: (
  instance: CML.Value,
  rhs: CML.Value,
) => Effect.Effect<CML.Value, ValueError>;
```

----------------------------------------

TITLE: Hashing and Creating AddressContent (TypeScript)
DESCRIPTION: Hashes spending data and attributes to create a new AddressContent instance of a specific type. Returns an Effect that may fail with AddressContentError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressContent.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const hashAndCreate: (
  addrType: CML.ByronAddrType,
  spendingData: CML.SpendingData,
  attributes: CML.AddrAttributes,
) => Effect.Effect<CML.AddressContent, AddressContentError>;
```

----------------------------------------

TITLE: Constructing CIP25ChunkableString from JSON String (Effect)
DESCRIPTION: Static method to create a CIP25ChunkableString instance from a JSON string. Returns an Effect that may fail with CIP25ChunkableStringError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25ChunkableString.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.CIP25ChunkableString, CIP25ChunkableStringError>;
```

----------------------------------------

TITLE: Constructing ByronAddress from CBOR bytes (Effect)
DESCRIPTION: Static method to decode CBOR encoded bytes into a ByronAddress using the Effect type for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ByronAddress.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.ByronAddress, ByronAddressError>;
```

----------------------------------------

TITLE: Creating Certificate from CBOR Hex in TypeScript
DESCRIPTION: Creates a Certificate instance from a CBOR hex string. Takes a string representing CBOR data in hexadecimal format and returns an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Constructing Ed25519Signature from Hex (Safe)
DESCRIPTION: Static method to create an Ed25519Signature instance from a hexadecimal string. Returns an Effect that resolves to the signature or an error.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519Signature.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.Ed25519Signature, Ed25519SignatureError>;
```

----------------------------------------

TITLE: Creating UnitInterval from JSON String (Effect)
DESCRIPTION: Deserializes a UnitInterval instance from a JSON string, wrapped in an Effect. Requires a JSON string representing the UnitInterval. Returns an Effect that resolves to CML.UnitInterval or rejects with UnitIntervalError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/UnitInterval.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.UnitInterval, UnitIntervalError>;
```

----------------------------------------

TITLE: Getting Transaction ID with Effect (Safe)
DESCRIPTION: Retrieves the transaction hash (ID) associated with the input, wrapped in an Effect for error handling. This method provides safe access to the input's transaction identifier.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionInput.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const transactionId: (
  instance: CML.TransactionInput,
) => Effect.Effect<CML.TransactionHash, TransactionInputError>;
```

----------------------------------------

TITLE: Adding Vkey Witness to SignedTxBuilder using Effect in TypeScript
DESCRIPTION: Adds a Vkeywitness to the SignedTxBuilder instance. This function returns an Effect that resolves to void upon successful addition or fails with a SignedTxBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SignedTxBuilder.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const addVkey: (
  instance: CML.SignedTxBuilder,
  vkey: CML.Vkeywitness,
) => Effect.Effect<void, SignedTxBuilderError>;
```

----------------------------------------

TITLE: Constructing ProtocolParamUpdate from JSON with Effect
DESCRIPTION: Static method to create a ProtocolParamUpdate instance from a JSON string, wrapped in an Effect for safe error handling. Requires the Effect library and a JSON string input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_3

LANGUAGE: TypeScript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.ProtocolParamUpdate, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Check ScriptHash Equality
DESCRIPTION: Compares two ScriptHash instances to determine if they represent the same script hash. This function performs a deep comparison of the hash values.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/ScriptHash.ts.md#_snippet_12

LANGUAGE: ts
CODE:
```
export declare const equals: (a: ScriptHash, b: ScriptHash) => boolean;
```

LANGUAGE: ts
CODE:
```
import { ScriptHash } from "@lucid-evolution/experimental";
import assert from "assert";

const hash1 = ScriptHash.makeOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const hash2 = ScriptHash.makeOrThrow(
  "c37b1b5dc0669f1d3c61a6fddb2e8fde96be87b881c60bce8e8d542f",
);
const hash3 = ScriptHash.makeOrThrow(
  "2cc106ddd406fe57fd1ec4025f5a03a3fd0701bd0204fc3c00bef952",
);

assert(ScriptHash.equals(hash1, hash2) === true);
assert(ScriptHash.equals(hash1, hash3) === false);
```

----------------------------------------

TITLE: Getting maxBlockExUnits from ProtocolParamUpdate in TypeScript
DESCRIPTION: This method retrieves the maximum block execution units from a ProtocolParamUpdate instance. It takes a CML.ProtocolParamUpdate object as input and returns an Effect.Effect that resolves to CML.ExUnits or undefined, or rejects with a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_23

LANGUAGE: typescript
CODE:
```
export declare const maxBlockExUnits: (
  instance: CML.ProtocolParamUpdate,
) => Effect.Effect<CML.ExUnits | undefined, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Creating Stake Registration and Delegation Certificate in TypeScript
DESCRIPTION: Creates a new stake registration and delegation certificate. Requires the stake credential (CML.Credential), the pool's Ed25519 key hash, and the deposit amount (bigint), returning an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const newStakeRegDelegCert: (
  stakeCredential: CML.Credential,
  pool: CML.Ed25519KeyHash,
  deposit: bigint,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Get Single CIP25String64 (Effect)
DESCRIPTION: Retrieves the single CIP25String64 representation of a CIP25ChunkableString instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25ChunkableString.ts.md#_snippet_14

LANGUAGE: TypeScript
CODE:
```
export declare const asSingle: (
  instance: CML.CIP25ChunkableString,
) => Effect.Effect<CML.CIP25String64 | undefined, CIP25ChunkableStringError>;
```

----------------------------------------

TITLE: Converting AddressContent to CBOR Bytes (TypeScript)
DESCRIPTION: Serializes an AddressContent instance into CBOR bytes, wrapped in an Effect for error handling. Requires an AddressContent instance. Returns an Effect that resolves to Uint8Array or an AddressContentError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AddressContent.ts.md#_snippet_23

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.AddressContent,
) => Effect.Effect<Uint8Array, AddressContentError>;
```

----------------------------------------

TITLE: Creating 'ScriptAny' NativeScript (Effect) - TypeScript
DESCRIPTION: Constructs a 'ScriptAny' NativeScript requiring at least one of the provided sub-scripts to be satisfied. Returns an Effect that may contain the NativeScript or a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const newScriptAny: (
  nativeScripts: CML.NativeScriptList,
) => Effect.Effect<CML.NativeScript, NativeScriptError>;
```

----------------------------------------

TITLE: Set Proposal Procedures - TransactionBody - TypeScript
DESCRIPTION: Sets the list of proposal procedures for a TransactionBody instance. Takes the instance and the CML.ProposalProcedureList as input. Returns an Effect that resolves to void on success or rejects with a TransactionBodyError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBody.ts.md#_snippet_33

LANGUAGE: TypeScript
CODE:
```
export declare const setProposalProcedures: (
  instance: CML.TransactionBody,
  proposalProcedures: CML.ProposalProcedureList,
) => Effect.Effect<void, TransactionBodyError>;
```

----------------------------------------

TITLE: fromHex
DESCRIPTION: Static method fromHex of Ed25519KeyHash. Creates an Ed25519KeyHash instance from a hexadecimal string, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Ed25519KeyHash.ts.md#_snippet_1

LANGUAGE: typescript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.Ed25519KeyHash, Ed25519KeyHashError>;
```

----------------------------------------

TITLE: Getting BootstrapWitness Public Key TypeScript
DESCRIPTION: This method retrieves the public key associated with a BootstrapWitness instance. It takes the instance as input and returns an Effect that resolves to the PublicKey or a BootstrapWitnessError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BootstrapWitness.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const publicKey: (
  instance: CML.BootstrapWitness,
) => Effect.Effect<CML.PublicKey, BootstrapWitnessError>;
```

----------------------------------------

TITLE: Converting BlockHeaderHash to Hex (Safe) - TypeScript
DESCRIPTION: Converts a BlockHeaderHash instance to its hexadecimal string representation. This method returns an Effect for safe execution and error handling using BlockHeaderHashError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/BlockHeaderHash.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const toHex: (
  instance: CML.BlockHeaderHash,
) => Effect.Effect<string, BlockHeaderHashError>;
```

----------------------------------------

TITLE: Check if Script is Plutus V2 (Effect)
DESCRIPTION: Checks if a `CML.Script` instance is a PlutusV2Script, returning the PlutusV2Script wrapped in an Effect if successful, or undefined. This operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_17

LANGUAGE: TypeScript
CODE:
```
export declare const asPlutusV2: (
  instance: CML.Script,
) => Effect.Effect<CML.PlutusV2Script | undefined, ScriptError>;
```

----------------------------------------

TITLE: Serialize Script to CBOR Hex (Effect)
DESCRIPTION: Serializes a `CML.Script` instance into its CBOR hexadecimal string representation, returning a string wrapped in an Effect. This operation is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Script.ts.md#_snippet_26

LANGUAGE: TypeScript
CODE:
```
export declare const toCborHex: (
  instance: CML.Script,
) => Effect.Effect<string, ScriptError>;
```

----------------------------------------

TITLE: Use Reference Script from UTxO with Lucid (TypeScript)
DESCRIPTION: This snippet shows how to find a UTxO containing a reference script at a given address and then use that reference script in a transaction. Instead of attaching the full validator script, the transaction references the UTxO containing the script.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/reference-scripts.mdx#_snippet_1

LANGUAGE: typescript
CODE:
```
// Find a UTxO containing a reference script
const allUTxOs = await lucid.utxosAt(scriptAddress);
const refScriptUTxO = allUTxOs.filter((utxo) => utxo.scriptRef)[0];

// Use the reference script instead of attaching the validator
const tx = await lucid
  .newTx()
  .collectFrom([utxoToSpend], redeemer)
  .readFrom([refScriptUTxO]) // Reference the script UTxO
  .complete();
```

----------------------------------------

TITLE: Converting Address to Hex (Effect)
DESCRIPTION: Converts a CML.Address instance to its hexadecimal string representation using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_22

LANGUAGE: ts
CODE:
```
export declare const toHex: (
  instance: CML.Address,
) => Effect.Effect<string, AddressError>;
```

----------------------------------------

TITLE: Getting ConwayFormatTxOut Amount (Effect) - TypeScript
DESCRIPTION: Method to retrieve the value amount associated with a `ConwayFormatTxOut` instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ConwayFormatTxOut.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const amount: (
  instance: CML.ConwayFormatTxOut,
) => Effect.Effect<CML.Value, ConwayFormatTxOutError>;
```

----------------------------------------

TITLE: Checking CML Transaction Validity (Safe) - TypeScript
DESCRIPTION: Checks if a CML Transaction instance is marked as valid. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_12

LANGUAGE: TypeScript
CODE:
```
export declare const isValid: (
  instance: CML.Transaction,
) => Effect.Effect<boolean, TransactionError>;
```

----------------------------------------

TITLE: Merge Fake Witnesses into TransactionWitnessSetBuilder TypeScript
DESCRIPTION: Merges fake witnesses based on the required witness set into the TransactionWitnessSetBuilder instance. Returns an Effect indicating success or failure.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSetBuilder.ts.md#_snippet_17

LANGUAGE: typescript
CODE:
```
export declare const mergeFakeWitness: (
  instance: CML.TransactionWitnessSetBuilder,
  requiredWits: CML.RequiredWitnessSet,
) => Effect.Effect<void, TransactionWitnessSetBuilderError>;
```

----------------------------------------

TITLE: Set Max Value Size TransactionBuilderConfigBuilder TypeScript
DESCRIPTION: Sets the maximum size of a value (assets) within a transaction output for the transaction builder configuration. This method returns an Effect, indicating it might involve side effects or potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionBuilderConfigBuilder.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const maxValueSize: (
  instance: CML.TransactionBuilderConfigBuilder,
  _maxValueSize: number,
) => Effect.Effect<
  CML.TransactionBuilderConfigBuilder,
  TransactionBuilderConfigBuilderError
>;
```

----------------------------------------

TITLE: Creating 'InvalidHereafter' NativeScript (Effect) - TypeScript
DESCRIPTION: Constructs an 'InvalidHereafter' NativeScript that is invalid hereafter a specific slot. Returns an Effect that may contain the NativeScript or a NativeScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/NativeScript.ts.md#_snippet_6

LANGUAGE: TypeScript
CODE:
```
export declare const newScriptInvalidHereafter: (
  after: bigint,
) => Effect.Effect<CML.NativeScript, NativeScriptError>;
```

----------------------------------------

TITLE: Creating Certificate from CBOR Bytes in TypeScript
DESCRIPTION: Creates a Certificate instance from CBOR bytes. Takes a Uint8Array of CBOR data as input and returns an Effect containing the CML.Certificate or a CertificateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_0

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.Certificate, CertificateError>;
```

----------------------------------------

TITLE: Getting Keys from PlutusMap (Effect) in TypeScript
DESCRIPTION: Retrieves a list of all keys present in a CML.PlutusMap instance. This operation is wrapped in an Effect to handle potential errors, returning an Effect that resolves to a CML.PlutusDataList containing all keys or fails with a PlutusMapError. It requires the map instance.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusMap.ts.md#_snippet_11

LANGUAGE: typescript
CODE:
```
export declare const keys: (
  instance: CML.PlutusMap,
) => Effect.Effect<CML.PlutusDataList, PlutusMapError>;
```

----------------------------------------

TITLE: Convert ParameterChangeAction to Canonical CBOR Hex (TypeScript)
DESCRIPTION: Converts a ParameterChangeAction instance into its canonical CBOR hexadecimal representation. Returns an Effect wrapped string or a ParameterChangeActionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ParameterChangeAction.ts.md#_snippet_13

LANGUAGE: ts
CODE:
```
export declare const toCanonicalCborHex: (
  instance: CML.ParameterChangeAction,
) => Effect.Effect<string, ParameterChangeActionError>;
```

----------------------------------------

TITLE: Adding Vkey Witness to TransactionWitnessSetBuilder
DESCRIPTION: Adds a Vkeywitness to the TransactionWitnessSetBuilder instance. This method is wrapped in an Effect and may fail with a TransactionWitnessSetBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionWitnessSetBuilder.ts.md#_snippet_9

LANGUAGE: TypeScript
CODE:
```
export declare const addVkey: (
  instance: CML.TransactionWitnessSetBuilder,
  vkeyWitness: CML.Vkeywitness,
) => Effect.Effect<void, TransactionWitnessSetBuilderError>;
```

----------------------------------------

TITLE: Constructing PlutusV1Script from Raw Bytes (TypeScript)
DESCRIPTION: Static method to create a PlutusV1Script instance from a Uint8Array containing raw script bytes. Returns an Effect that encapsulates the result or a PlutusV1ScriptError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PlutusV1Script.ts.md#_snippet_4

LANGUAGE: typescript
CODE:
```
export declare const fromRawBytes: (
  bytes: Uint8Array,
) => Effect.Effect<CML.PlutusV1Script, PlutusV1ScriptError>;
```

----------------------------------------

TITLE: Convert ParameterChangeAction to CBOR Hex (TypeScript)
DESCRIPTION: Converts a ParameterChangeAction instance into its CBOR hexadecimal representation. Returns an Effect wrapped string or a ParameterChangeActionError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ParameterChangeAction.ts.md#_snippet_15

LANGUAGE: ts
CODE:
```
export declare const toCborHex: (
  instance: CML.ParameterChangeAction,
) => Effect.Effect<string, ParameterChangeActionError>;
```

----------------------------------------

TITLE: Setting Max Block Body Size on ProtocolParamUpdate in TypeScript
DESCRIPTION: Sets the maximum block body size parameter on a ProtocolParamUpdate instance. Requires a CML.ProtocolParamUpdate instance and a bigint value for the size. Returns an Effect.Effect indicating success or a ProtocolParamUpdateError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ProtocolParamUpdate.ts.md#_snippet_33

LANGUAGE: typescript
CODE:
```
export declare const setMaxBlockBodySize: (
  instance: CML.ProtocolParamUpdate,
  maxBlockBodySize: bigint,
) => Effect.Effect<void, ProtocolParamUpdateError>;
```

----------------------------------------

TITLE: Applying Complex Parameter (OutputReference) to Plutus Script (TypeScript/Rust)
DESCRIPTION: Illustrates applying a complex type parameter, specifically an `OutputReference` represented as a `Constr`, to a PlutusV3 validator script. Includes the corresponding Rust type definition and validator signature.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/applying-parameters.mdx#_snippet_2

LANGUAGE: typescript
CODE:
```
const oRef = new Constr(0, [String(utxo.txHash), BigInt(utxo.outputIndex)]);

const yourValidator = {
  type: "PlutusV3",
  script: applyParamsToScript(
    "5907945907910102...", // CBOR
    [oRef] // Parameters
  ),
};
```

LANGUAGE: rust
CODE:
```
type OutputReference {
  transaction_id: ByteArray,
  output_index: Int,
}

validator your_validator(o_ref: OutputReference) { .. }
```

----------------------------------------

TITLE: Get Length of CommitteeColdCredentialList (Effect) TypeScript
DESCRIPTION: Gets the number of elements currently in the CommitteeColdCredentialList instance. This operation is wrapped in an Effect and can return a CommitteeColdCredentialListError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CommitteeColdCredentialList.ts.md#_snippet_6

LANGUAGE: typescript
CODE:
```
export declare const len: (
  instance: CML.CommitteeColdCredentialList,
) => Effect.Effect<number, CommitteeColdCredentialListError>;
```

----------------------------------------

TITLE: Converting PoolMetadata to JSON String (Effect)
DESCRIPTION: Converts a PoolMetadata instance into a JSON string representation. This method is wrapped in an Effect to safely handle potential errors during the conversion process.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/PoolMetadata.ts.md#_snippet_16

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.PoolMetadata,
) => Effect.Effect<string, PoolMetadataError>;
```

----------------------------------------

TITLE: Creating RedeemerVal from JSON with Effect (TypeScript)
DESCRIPTION: Deserializes a RedeemerVal instance from its JSON string representation. This static method is wrapped in an Effect to handle potential parsing or validation errors from the JSON input.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/RedeemerVal.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.RedeemerVal, RedeemerValError>;
```

----------------------------------------

TITLE: Get Length of TransactionMetadatumList with Effect TypeScript
DESCRIPTION: Gets the number of elements in a TransactionMetadatumList instance, wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatumList.ts.md#_snippet_6

LANGUAGE: typescript
CODE:
```
export declare const len: (
  instance: CML.TransactionMetadatumList,
) => Effect.Effect<number, TransactionMetadatumListError>;
```

----------------------------------------

TITLE: Convert AuxiliaryData to JSON String (Effect) - TypeScript
DESCRIPTION: This method converts an instance of CML.AuxiliaryData into its JSON string representation. It returns an Effect which may contain the resulting string or an AuxiliaryDataError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_34

LANGUAGE: typescript
CODE:
```
export declare const toJson: (
  instance: CML.AuxiliaryData,
) => Effect.Effect<string, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Adding Native Script Witness to Withdrawal (Effect)
DESCRIPTION: Configures the SingleWithdrawalBuilder to use a native script witness for the withdrawal. This method is Effect-wrapped and takes the builder instance, the native script, and witness information. It returns a CML.WithdrawalBuilderResult or a SingleWithdrawalBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SingleWithdrawalBuilder.ts.md#_snippet_4

LANGUAGE: TypeScript
CODE:
```
export declare const nativeScript: (
  instance: CML.SingleWithdrawalBuilder,
  _nativeScript: CML.NativeScript,
  witnessInfo: CML.NativeScriptWitnessInfo,
) => Effect.Effect<CML.WithdrawalBuilderResult, SingleWithdrawalBuilderError>;
```

----------------------------------------

TITLE: Cast Certificate to StakeVoteDelegCert - TypeScript
DESCRIPTION: Attempts to cast a generic CML.Certificate instance to a CML.StakeVoteDelegCert type. Returns an Effect containing the casted certificate if successful, undefined if the type doesn't match, or a CertificateError if an error occurs during the process.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Certificate.ts.md#_snippet_51

LANGUAGE: TypeScript
CODE:
```
export declare const asStakeVoteDelegCert: (
  instance: CML.Certificate,
) => Effect.Effect<CML.StakeVoteDelegCert | undefined, CertificateError>;
```

----------------------------------------

TITLE: Serialize StakeRegistration To JSON CML TypeScript
DESCRIPTION: Method to serialize a StakeRegistration instance into a JSON string. Returns an Effect that may fail with a StakeRegistrationError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/StakeRegistration.ts.md#_snippet_16

LANGUAGE: TypeScript
CODE:
```
export declare const toJson: (
  instance: CML.StakeRegistration,
) => Effect.Effect<string, StakeRegistrationError>;
```

----------------------------------------

TITLE: Create Constitutional Committee Hot ScriptHash Voter (Effect)
DESCRIPTION: Static method to create a Voter object representing a Constitutional Committee Hot ScriptHash. Takes a CML.ScriptHash as input. Returns an Effect that resolves to a CML.Voter or fails with a VoterError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Voter.ts.md#_snippet_4

LANGUAGE: typescript
CODE:
```
export declare const newConstitutionalCommitteeHotScriptHash: (
  scriptHash: CML.ScriptHash,
) => Effect.Effect<CML.Voter, VoterError>;
```

----------------------------------------

TITLE: Constructing AssetName from JSON String (Safe)
DESCRIPTION: Static method to create an AssetName instance from a JSON string. Returns an Effect that may fail with AssetNameError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const fromJson: (
  json: string,
) => Effect.Effect<CML.AssetName, AssetNameError>;
```

----------------------------------------

TITLE: Getting Input from TransactionUnspentOutput Instance (Effect)
DESCRIPTION: Method to extract the TransactionInput component from a TransactionUnspentOutput instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionUnspentOutput.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const input: (
  instance: CML.TransactionUnspentOutput,
) => Effect.Effect<CML.TransactionInput, TransactionUnspentOutputError>;
```

----------------------------------------

TITLE: Get CBOR Bytes OperationalCert TypeScript
DESCRIPTION: Documents the `toCborBytes` method for `OperationalCert`. It takes an `OperationalCert` instance and returns an `Effect` that resolves to a `Uint8Array` representing the CBOR bytes, or an `OperationalCertError`. This method provides a safe way to obtain the standard CBOR representation.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/OperationalCert.ts.md#_snippet_33

LANGUAGE: typescript
CODE:
```
export declare const toCborBytes: (
  instance: CML.OperationalCert,
) => Effect.Effect<Uint8Array, OperationalCertError>;
```

----------------------------------------

TITLE: Getting Cold Credentials from CML UpdateCommittee (Effect)
DESCRIPTION: Retrieves the list of cold credentials associated with the `UpdateCommittee` instance. Uses the Effect pattern for potential error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/UpdateCommittee.ts.md#_snippet_10

LANGUAGE: TypeScript
CODE:
```
export declare const coldCredentials: (
  instance: CML.UpdateCommittee,
) => Effect.Effect<CML.CommitteeColdCredentialList, UpdateCommitteeError>;
```

----------------------------------------

TITLE: Using lucid.chain() Method
DESCRIPTION: Demonstrates the basic usage of the `lucid.chain()` method to build a transaction and obtain updated wallet UTXOs, derived outputs, and the transaction sign builder.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/transaction-chaining.mdx#_snippet_0

LANGUAGE: typescript
CODE:
```
const [newWalletUTxOs, derivedOutputs, txSignBuilder] = await lucid
  .newTx()
  .pay.ToAddress(recipientAddress, { lovelace: 5_000_000n })
  .chain();
```

----------------------------------------

TITLE: Getting CIP25LabelMetadata Key (Effect)
DESCRIPTION: Retrieves the CIP25LabelMetadata key from a CIP25Metadata instance, wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25Metadata.ts.md#_snippet_11

LANGUAGE: TypeScript
CODE:
```
export declare const key_721: (
  instance: CML.CIP25Metadata,
) => Effect.Effect<CML.CIP25LabelMetadata, CIP25MetadataError>;
```

----------------------------------------

TITLE: Creating CML AuxiliaryData from CBOR Hex (Effect)
DESCRIPTION: Static method to deserialize AuxiliaryData from a hexadecimal string representing CBOR bytes, wrapped in an Effect. Provides a safe way to parse hex-encoded CBOR.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AuxiliaryData.ts.md#_snippet_2

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborHex: (
  cborBytes: string,
) => Effect.Effect<CML.AuxiliaryData, AuxiliaryDataError>;
```

----------------------------------------

TITLE: Deregister Stake Address as DRep - Lucid Evolution - TypeScript
DESCRIPTION: This snippet shows how to deregister a stake address from its role as a Delegated Representative (DRep) using the `deregister.DRep` method in Lucid Evolution.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/governance.mdx#_snippet_8

LANGUAGE: TypeScript
CODE:
```
await lucid.newTx()
  .deregister.DRep(rewardAddress)
  .complete();
```

----------------------------------------

TITLE: Constructing AssetName from Hex String (Safe)
DESCRIPTION: Static method to create an AssetName instance from a hexadecimal string representation of the asset name bytes. Returns an Effect that may fail with AssetNameError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_2

LANGUAGE: typescript
CODE:
```
export declare const fromHex: (
  input: string,
) => Effect.Effect<CML.AssetName, AssetNameError>;
```

----------------------------------------

TITLE: Converting TransactionMetadatum to JSON Value (Effect)
DESCRIPTION: Method toJsonValue of TransactionMetadatum. Converts the metadatum to a JSON value (any type) wrapped in an Effect.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionMetadatum.ts.md#_snippet_24

LANGUAGE: typescript
CODE:
```
export declare const toJsonValue: (
  instance: CML.TransactionMetadatum,
) => Effect.Effect<any, TransactionMetadatumError>;
```

----------------------------------------

TITLE: Encoding to Plutus Data with Schema (TypeScript)
DESCRIPTION: Encodes a TypeScript value to a Plutus Data Constructor using a schema. Throws an error if encoding fails.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/Data.ts.md#_snippet_10

LANGUAGE: ts
CODE:
```
export declare const encodeDataOrThrow: <Source, Target extends Data>(
  input: unknown,
  schema: Schema.Schema<Source, Target>,
  options?: SchemaAST.ParseOptions,
) => Target;
```

LANGUAGE: ts
CODE:
```
import { Data, TSchema } from "@lucid-evolution/experimental";

const token: unknown = {
  policyId: "deadbeef",
  assetName: "cafe",
  amount: 1000n,
};

const Token = TSchema.Struct({
  policyId: TSchema.ByteArray,
  assetName: TSchema.ByteArray,
  amount: TSchema.Integer,
});

const data = Data.encodeDataOrThrow(token, Token);
// { index: 0n, fields: ["deadbeef", "cafe", 1000n] }
```

----------------------------------------

TITLE: Getting Name from CIP25MiniMetadataDetails (Effect)
DESCRIPTION: Retrieves the name property from a `CIP25MiniMetadataDetails` instance, wrapped in an `Effect`. Returns a `CML.CIP25String64` or `undefined`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/CIP25MiniMetadataDetails.ts.md#_snippet_8

LANGUAGE: TypeScript
CODE:
```
export declare const name: (
  instance: CML.CIP25MiniMetadataDetails,
) => Effect.Effect<
  CML.CIP25String64 | undefined,
  CIP25MiniMetadataDetailsError
>;
```

----------------------------------------

TITLE: Creating CML Transaction from CBOR Bytes (Safe) - TypeScript
DESCRIPTION: Deserializes a CML Transaction from its CBOR byte representation. This is the safe version wrapped in an Effect monad, which can fail with a `TransactionError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Transaction.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const fromCborBytes: (
  cborBytes: Uint8Array,
) => Effect.Effect<CML.Transaction, TransactionError>;
```

----------------------------------------

TITLE: Serializing AssetName to Canonical CBOR Bytes (Safe)
DESCRIPTION: Method to serialize an AssetName instance into canonical CBOR encoded bytes. Returns an Effect that may fail with AssetNameError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/AssetName.ts.md#_snippet_14

LANGUAGE: typescript
CODE:
```
export declare const toCanonicalCborBytes: (
  instance: CML.AssetName,
) => Effect.Effect<Uint8Array, AssetNameError>;
```

----------------------------------------

TITLE: Encode Bytes as Metadatum (Effect) - TypeScript
DESCRIPTION: Encodes a `Uint8Array` into a `CML.TransactionMetadatum` using an Effect wrapper for error handling. Returns an `Effect` that resolves to the metadatum or fails with `EncodeArbitraryBytesAsMetadatumError`.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Utils/encode_arbitrary_bytes_as_metadatum.ts.md#_snippet_1

LANGUAGE: TypeScript
CODE:
```
export declare const encodeArbitraryBytesAsMetadatum: (
  bytes: Uint8Array,
) => Effect.Effect<
  CML.TransactionMetadatum,
  EncodeArbitraryBytesAsMetadatumError
>;
```

----------------------------------------

TITLE: Converting Address to JS Value (Effect)
DESCRIPTION: Converts a CML.Address instance to a standard JavaScript value using an Effect wrapper. This method is designed for use within the Effect system and handles potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Address.ts.md#_snippet_23

LANGUAGE: ts
CODE:
```
export declare const toJsValue: (
  instance: CML.Address,
) => Effect.Effect<any, AddressError>;
```

----------------------------------------

TITLE: Adding Bootstrap Witness to SignedTxBuilder using Effect in TypeScript
DESCRIPTION: Adds a BootstrapWitness to the SignedTxBuilder instance. This operation returns an Effect that resolves to void on success or fails with a SignedTxBuilderError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/SignedTxBuilder.ts.md#_snippet_5

LANGUAGE: TypeScript
CODE:
```
export declare const addBootstrap: (
  instance: CML.SignedTxBuilder,
  bootstrap: CML.BootstrapWitness,
) => Effect.Effect<void, SignedTxBuilderError>;
```

----------------------------------------

TITLE: Define Self Redeemer Builder (TypeScript)
DESCRIPTION: Defines a RedeemerBuilder of kind 'self'. This specialized builder is intended for `Spend` script purposes only. Its `makeRedeemer` function is automatically provided with the index of the specific input being spent by the validator, allowing the validator to efficiently locate its corresponding input in the transaction's input list.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/docs/pages/documentation/deep-dives/validator-interactions/advanced/redeemer-indexing.mdx#_snippet_4

LANGUAGE: typescript
CODE:
```
  const redeemer: RedeemerBuilder = {
      kind: "self",
      makeRedeemer: (inputIdx: bigint) => {
          return Data.to(inputIdx);
      },
  };
```

----------------------------------------

TITLE: Add TransactionOutput to List (Effect) TypeScript
DESCRIPTION: Adds a CML.TransactionOutput element to a TransactionOutputList instance within an Effect.Effect context. This method is the safe, effectful way to modify the list, handling potential errors.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/TransactionOutputList.ts.md#_snippet_3

LANGUAGE: typescript
CODE:
```
export declare const add: (
  instance: CML.TransactionOutputList,
  elem: CML.TransactionOutput,
) => Effect.Effect<void, TransactionOutputListError>;
```

----------------------------------------

TITLE: Serializing ScriptInvalidBefore to CBOR Bytes with Effect (TypeScript)
DESCRIPTION: Serializes a ScriptInvalidBefore instance to its CBOR byte representation. This method is wrapped in an Effect for error handling.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/ScriptInvalidBefore.ts.md#_snippet_13

LANGUAGE: TypeScript
CODE:
```
export declare const toCborBytes: (
  instance: CML.ScriptInvalidBefore,
) => Effect.Effect<Uint8Array, ScriptInvalidBeforeError>;
```

----------------------------------------

TITLE: Get MultiAsset from Value (Effect)
DESCRIPTION: Retrieves the multiasset part from a CML.Value instance. Returns an Effect that resolves to a CML.MultiAsset or rejects with a ValueError.
SOURCE: https://github.com/anastasia-labs/lucid-evolution/blob/main/packages/experimental/docs/modules/CML/Value.ts.md#_snippet_20

LANGUAGE: ts
CODE:
```
export declare const multiAsset: (
  instance: CML.Value,
) => Effect.Effect<CML.MultiAsset, ValueError>;
```