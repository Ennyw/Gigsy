// Off-chain code for the Gigsy bounty escrow (bounty/bounty/validators/escrow.ak).
// Network comes from src/config/network.ts (Preprod by default). The datum and redeemer encodings here must match the validator:
//
//   BountyDatum    = Constr 0 [creator: ByteArray(28), deadline: Int (POSIX ms)]
//   BountyRedeemer = Award  -> Constr 0 [winner: Address]
//                    Refund -> Constr 1 []
//   Address        = Constr 0 [payment: Credential, stake: Option<StakeCredential>]
//   Credential     = VerificationKey -> Constr 0 [hash] | Script -> Constr 1 [hash]
//   Option         = Some -> Constr 0 [x] | None -> Constr 1 []
//   StakeCredential= Inline -> Constr 0 [Credential] | Pointer -> Constr 1 [a, b, c]
import {
  Constr,
  Data,
  getAddressDetails,
  paymentCredentialOf,
  validatorToAddress,
  type SpendingValidator,
  type UTxO,
} from '@lucid-evolution/lucid';
import blueprint from '../bounty-contract/plutus.json';
import { NETWORK, NETWORK_ID, ADDRESS_PREFIX } from '../config/network';

const VALIDATOR_TITLE = 'escrow.escrow.spend';

export const escrowValidator = (): SpendingValidator => {
  const entry = (blueprint as any).validators.find((v: any) => v.title === VALIDATOR_TITLE);
  if (!entry) throw new Error(`Escrow validator ${VALIDATOR_TITLE} missing from plutus.json`);
  return { type: 'PlutusV3', script: entry.compiledCode };
};

export const escrowAddress = (): string => validatorToAddress(NETWORK, escrowValidator());

export const adaToLovelace = (ada: number): bigint => BigInt(Math.round(ada * 1_000_000));

// ---------------------------------------------------------------------------
// Data encoding
// ---------------------------------------------------------------------------
const credentialData = (cred: { type: 'Key' | 'Script'; hash: string }) =>
  new Constr(cred.type === 'Key' ? 0 : 1, [cred.hash]);

export const addressToData = (bech32: string) => {
  const details = getAddressDetails(bech32);
  if (!details.paymentCredential) throw new Error('Address has no payment credential');
  const stake = details.stakeCredential
    ? new Constr(0, [new Constr(0, [credentialData(details.stakeCredential)])])
    : new Constr(1, []);
  return new Constr(0, [credentialData(details.paymentCredential), stake]);
};

export const bountyDatum = (creatorKeyHash: string, deadlineMs: number): string =>
  Data.to(new Constr(0, [creatorKeyHash, BigInt(deadlineMs)]));

export const parseBountyDatum = (datumCbor: string): { creator: string; deadline: number } => {
  const d = Data.from(datumCbor) as Constr<any>;
  if (!(d instanceof Constr) || d.index !== 0 || d.fields.length !== 2) {
    throw new Error('Not a Gigsy escrow datum');
  }
  return { creator: d.fields[0] as string, deadline: Number(d.fields[1] as bigint) };
};

const awardRedeemer = (winnerBech32: string) => Data.to(new Constr(0, [addressToData(winnerBech32)]));
const refundRedeemer = () => Data.to(new Constr(1, []));

const creatorKeyHash = (walletAddress: string): string => {
  const cred = paymentCredentialOf(walletAddress);
  if (cred.type !== 'Key') throw new Error('Connect a normal (key) wallet address to manage bounties');
  return cred.hash;
};

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

/** Lock `amountAda` for a bounty. Refunds become possible after `deadlineMs`. */
export const lockBountyFunds = async (
  lucid: any,
  walletAddress: string,
  amountAda: number,
  deadlineMs: number,
): Promise<{ txHash: string; contractAddress: string; amount: number }> => {
  // Below ~1 ADA the output would fail the ledger's min-UTxO rule.
  if (!(amountAda >= 2)) throw new Error('Escrowed bounties need at least 2 ADA');
  if (!(deadlineMs > Date.now())) throw new Error('Bounty deadline must be in the future');

  const contractAddress = escrowAddress();
  const tx = await lucid
    .newTx()
    .pay.ToContract(
      contractAddress,
      { kind: 'inline', value: bountyDatum(creatorKeyHash(walletAddress), deadlineMs) },
      { lovelace: adaToLovelace(amountAda) },
    )
    .complete();
  const signed = await tx.sign.withWallet().complete();
  const txHash = await signed.submit();
  return { txHash, contractAddress, amount: amountAda };
};

/** The escrow UTxO created by `lockTxHash`. */
export const findEscrowUtxo = async (lucid: any, lockTxHash: string): Promise<UTxO> => {
  const utxos: UTxO[] = await lucid.utxosAt(escrowAddress());
  const utxo = utxos.find((u) => u.txHash === lockTxHash);
  if (!utxo) throw new Error('Escrow funds not found on-chain (already awarded or refunded, or not confirmed yet)');
  if (!utxo.datum) throw new Error('Escrow UTxO has no inline datum');
  return utxo;
};

/** Pay the whole escrow to `winnerAddress`. Must be signed by the bounty creator. */
export const awardBounty = async (
  lucid: any,
  walletAddress: string,
  lockTxHash: string,
  winnerAddress: string,
): Promise<string> => {
  const utxo = await findEscrowUtxo(lucid, lockTxHash);
  const { creator } = parseBountyDatum(utxo.datum!);
  if (creator !== creatorKeyHash(walletAddress)) throw new Error('Only the bounty creator can award it');
  if (getAddressDetails(winnerAddress).networkId !== NETWORK_ID) throw new Error(`Winner must be a ${NETWORK} address (${ADDRESS_PREFIX}...)`);
  if (paymentCredentialOf(winnerAddress).hash === creator) throw new Error('You cannot award a bounty to yourself');

  const tx = await lucid
    .newTx()
    .collectFrom([utxo], awardRedeemer(winnerAddress))
    .attach.SpendingValidator(escrowValidator())
    .pay.ToAddress(winnerAddress, { lovelace: utxo.assets.lovelace })
    .addSigner(walletAddress)
    .complete();
  const signed = await tx.sign.withWallet().complete();
  return signed.submit();
};

/** Return the escrow to the creator. Only valid after the bounty deadline. */
export const refundBounty = async (lucid: any, walletAddress: string, lockTxHash: string): Promise<string> => {
  const utxo = await findEscrowUtxo(lucid, lockTxHash);
  const { creator, deadline } = parseBountyDatum(utxo.datum!);
  if (creator !== creatorKeyHash(walletAddress)) throw new Error('Only the bounty creator can refund it');
  if (Date.now() <= deadline + 60_000) {
    throw new Error(`Refunds open after the deadline (${new Date(deadline).toLocaleString()})`);
  }

  const tx = await lucid
    .newTx()
    .collectFrom([utxo], refundRedeemer())
    .attach.SpendingValidator(escrowValidator())
    .pay.ToAddress(walletAddress, { lovelace: utxo.assets.lovelace })
    .addSigner(walletAddress)
    // validity must start strictly after the deadline; the chain's slot clock
    // can lag wall time slightly, hence the minute of margin above.
    .validFrom(Math.max(deadline + 1_000, Date.now() - 30_000))
    .complete();
  const signed = await tx.sign.withWallet().complete();
  return signed.submit();
};

/** Deadline for a bounty: end of its deadline date (UTC), or 30 days from now. */
export const bountyDeadlineMs = (deadline?: string): number => {
  if (deadline) {
    const t = Date.parse(`${deadline.slice(0, 10)}T23:59:59Z`);
    if (!Number.isNaN(t)) return t;
  }
  return Date.now() + 30 * 86_400_000;
};
