import { useEffect, useState } from 'react';

import { ESCROW_ADDRESS, KOIOS_URL } from '../config/network';

/** Lock transaction hash -> lovelace still sitting at the escrow script. */
export type LockedEscrows = Map<string, bigint>;

let cache: { at: number; value: Promise<LockedEscrows> } | null = null;

/**
 * Reads what is actually locked in the escrow script right now. The database
 * flag on a bounty is set by its poster, so it is never enough on its own to
 * call a reward "in escrow".
 */
export const fetchLockedEscrows = (): Promise<LockedEscrows> => {
  if (cache && Date.now() - cache.at < 60_000) return cache.value;
  const value = fetch(`${KOIOS_URL}/address_utxos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ _addresses: [ESCROW_ADDRESS] }),
  })
    .then((r) => { if (!r.ok) throw new Error(`Koios ${r.status}`); return r.json(); })
    .then((rows: { tx_hash: string; value: string }[]) => {
      const m: LockedEscrows = new Map();
      rows.forEach((u) => m.set(u.tx_hash, (m.get(u.tx_hash) ?? BigInt(0)) + BigInt(u.value)));
      return m;
    });
  cache = { at: Date.now(), value };
  value.catch(() => { cache = null; });
  return value;
};

/** True only if the lock transaction still holds at least `ada` at the script. */
export const isLocked = (locked: LockedEscrows | null, txHash?: string, ada?: number) => {
  if (!locked || !txHash || !ada) return false;
  const lovelace = locked.get(txHash);
  return lovelace !== undefined && lovelace >= BigInt(Math.round(ada * 1_000_000));
};

/** Locked escrows for React: undefined while loading, null if the chain API is unreachable. */
export const useLockedEscrows = () => {
  const [locked, setLocked] = useState<LockedEscrows | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    fetchLockedEscrows().then((m) => { if (live) setLocked(m); }).catch(() => { if (live) setLocked(null); });
    return () => { live = false; };
  }, []);
  return locked;
};
