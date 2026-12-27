import { CHALLENGE } from '../../config/challenge';
import { KOIOS_URL } from '../../config/network';
import type { Break } from '../../utils/challengeBoard';

/** Whether a bounty is the prize of "Break the escrow", now or earlier. */
export const isBreakPrize = (bountyId: string) => [CHALLENGE.bounty, ...CHALLENGE.earlier].includes(`/bounties/${bountyId}`);

interface TxInput { payment_addr?: { bech32?: string; cred?: string } }

/**
 * The wallet behind a break: whoever's own ADA went into the transaction, because only its owner can
 * sign that. null if there's more than one, or none, so nobody gets paid on a guess.
 */
export const walletBehind = (inputs: TxInput[] | undefined, posterKey: string): string | null => {
  const wallets = new Map<string, string>();
  for (const { payment_addr: a } of inputs ?? []) {
    // Addresses of these types belong to contracts, not people.
    if (a?.bech32 && a.cred && !/^addr(_test)?1[zx2w]/.test(a.bech32) && !wallets.has(a.cred)) wallets.set(a.cred, a.bech32);
  }
  const [only] = Array.from(wallets);
  return wallets.size === 1 && only[0] !== posterKey ? only[1] : null;
};

const hashOf = (b: Break) => b.proof.split('/').pop() ?? '';

/** Each break's wallet, by the link to its transaction. */
export const walletsBehind = async (breaks: Break[]): Promise<Record<string, string | null>> => {
  const r = await fetch(`${KOIOS_URL}/tx_info`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ _tx_hashes: breaks.map(hashOf), _inputs: true, _metadata: false, _assets: false, _scripts: false }),
  });
  if (!r.ok) throw new Error(`Koios ${r.status}`);
  const txs = await r.json() as { tx_hash: string; inputs?: TxInput[] }[];
  return Object.fromEntries(breaks.map((b) => [b.proof, walletBehind(txs.find((t) => t.tx_hash === hashOf(b))?.inputs, CHALLENGE.posterKey)]));
};
