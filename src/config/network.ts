// Which Cardano network Gigsy talks to. Preprod (the testnet) is the default
// and the only one to use while testing: it costs nothing. Set
// REACT_APP_CARDANO_NETWORK=Mainnet in the build environment to go live,
// and only after the escrow validator has had an external audit.
export type CardanoNetwork = 'Preprod' | 'Mainnet';

export const NETWORK: CardanoNetwork =
  process.env.REACT_APP_CARDANO_NETWORK === 'Mainnet' ? 'Mainnet' : 'Preprod';
export const IS_MAINNET = NETWORK === 'Mainnet';

/** CIP-30 getNetworkId(): 0 = any testnet, 1 = mainnet. */
export const NETWORK_ID = IS_MAINNET ? 1 : 0;
/** Bech32 prefix of a payment address on this network. */
export const ADDRESS_PREFIX = IS_MAINNET ? 'addr1' : 'addr_test1';

/**
 * Chain API. Koios no longer allows browser calls, so the app goes through
 * the `chain` Edge Function, which relays to Koios for the network above
 * (its CARDANO_NETWORK secret must match). Same paths as Koios.
 */
export const KOIOS_URL = `${process.env.REACT_APP_SUPABASE_URL}/functions/v1/chain`;

export const explorerTx = (hash: string) =>
  IS_MAINNET ? `https://cexplorer.io/tx/${hash}` : `https://preprod.cexplorer.io/tx/${hash}`;

/** How the network is named in the interface. */
export const NETWORK_NAME = IS_MAINNET ? 'Cardano mainnet' : 'Cardano Preprod testnet';
export const WRONG_NETWORK_MESSAGE = IS_MAINNET
  ? 'Gigsy runs on Cardano mainnet. Switch your wallet to mainnet and try again.'
  : 'Gigsy is running on the Cardano Preprod testnet. Switch your wallet to Preprod and try again.';

// The escrow script's address, fixed by the compiled validator in
// src/bounty-contract/plutus.json. scripts/test-escrow.mjs checks both.
export const ESCROW_ADDRESSES: Record<CardanoNetwork, string> = {
  Preprod: 'addr_test1wp8rsswlscsqs4dxttz3wt8yvvy8x4dqtkmhckr2rh2msqgqymdzy',
  Mainnet: 'addr1w98rsswlscsqs4dxttz3wt8yvvy8x4dqtkmhckr2rh2msqgmv03dp',
};
export const ESCROW_ADDRESS = ESCROW_ADDRESSES[NETWORK];
