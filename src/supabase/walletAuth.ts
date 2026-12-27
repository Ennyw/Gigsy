import supabase from './supabaseConfig';
import { NETWORK_ID, WRONG_NETWORK_MESSAGE } from '../config/network';

// Wallet sign-in and wallet linking via the wallet-auth Edge Function.
// The wallet signs a one-time challenge (CIP-30 signData); the function checks
// the signature server-side and only then issues a session or links the wallet.

type Action = 'verify' | 'link';

async function callWalletAuth(body: Record<string, unknown>): Promise<any> {
  const { data, error } = await supabase.functions.invoke('wallet-auth', { body });
  if (error) {
    let message = error.message;
    try {
      const payload = await (error as any).context?.json?.();
      if (payload?.error) message = payload.error;
    } catch {
      // keep the generic message
    }
    throw new Error(message);
  }
  return data;
}

function toHex(text: string): string {
  return Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Enable the wallet, sign a fresh challenge and send it to wallet-auth. */
async function signChallenge(walletName: string, action: Action): Promise<any> {
  const provider = window.cardano?.[walletName];
  if (!provider) throw new Error(`${walletName} wallet is not installed.`);

  const wallet: any = await provider.enable();
  if (!wallet.signData) throw new Error(`${walletName} does not support message signing (CIP-30 signData).`);

  if ((await wallet.getNetworkId()) !== NETWORK_ID) {
    throw new Error(WRONG_NETWORK_MESSAGE);
  }

  const used: string[] = await wallet.getUsedAddresses();
  const payAddressHex = used[0] ?? (await wallet.getChangeAddress());
  // Sign with the stake address: that key is what identifies the account. Wallets
  // without one (a single enterprise address) sign with the address itself.
  const addressHex = (await wallet.getRewardAddresses?.())?.[0] ?? payAddressHex;
  if (!addressHex) throw new Error('Could not read an address from the wallet.');

  const { nonce, message } = await callWalletAuth({ action: 'challenge' });
  const { signature, key } = await wallet.signData(addressHex, toHex(message));

  return callWalletAuth({ action, nonce, addressHex, signature, key, walletName, payAddressHex });
}

/** Sign in (creating the account on first use) with a Cardano wallet. */
export async function signInWithWallet(walletName: string) {
  const { token_hash } = await signChallenge(walletName, 'verify');
  const { data, error } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash });
  if (error) throw error;
  return data;
}

/** Attach a wallet to the signed-in account after proving ownership. */
export async function linkWalletToAccount(walletName: string): Promise<void> {
  await signChallenge(walletName, 'link');
}
