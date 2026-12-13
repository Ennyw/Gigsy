import { useEffect, useState } from 'react';

import { ESCROW_ADDRESS, KOIOS_URL } from '../config/network';

/** What one lock transaction still holds at the escrow script, and its terms. */
export interface EscrowLock {
  lovelace: bigint;
  /** From the inline datum; null when the datum is missing or not a BountyDatum. */
  creator: string | null;
  /** Refund opens after this (POSIX ms), from the datum. */
  deadline: number | null;
}
/** Lock transaction hash -> what is locked. */
export type LockedEscrows = Map<string, EscrowLock>;

/** Day a bounty is due, as the end of that day in UTC (the deadline the app locks with). */
export const endOfDayMs = (date: string): number | null => {
  const t = Date.parse(`${date.slice(0, 10)}T23:59:59Z`);
  return Number.isNaN(t) ? null : t;
};

/**
 * Reads a BountyDatum { creator: ByteArray, deadline: Int } from Koios's JSON
 * form of an inline datum: {"constructor":0,"fields":[{"bytes":..},{"int":..}]}.
 */
export const parseBountyDatumJson = (value: any): { creator: string; deadline: number } | null => {
  const [creator, deadline] = value?.fields ?? [];
  if (value?.constructor !== 0 || value.fields.length !== 2) return null;
  if (typeof creator?.bytes !== 'string' || creator.bytes.length !== 56) return null;
  const n = Number(deadline?.int);
  return Number.isSafeInteger(n) ? { creator: creator.bytes, deadline: n } : null;
};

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
    body: JSON.stringify({ _addresses: [ESCROW_ADDRESS], _extended: true }),
  })
    .then((r) => { if (!r.ok) throw new Error(`Koios ${r.status}`); return r.json(); })
    .then((rows: { tx_hash: string; value: string; inline_datum?: { value?: unknown } | null }[]) => {
      const m: LockedEscrows = new Map();
      rows.forEach((u) => {
        const datum = parseBountyDatumJson(u.inline_datum?.value);
        // The app locks one UTxO per bounty; a second output in the same tx
        // would have its own terms, so keep the first with a valid datum.
        const prev = m.get(u.tx_hash);
        if (prev && prev.deadline !== null) return;
        m.set(u.tx_hash, { lovelace: BigInt(u.value), creator: datum?.creator ?? null, deadline: datum?.deadline ?? null });
      });
      return m;
    });
  cache = { at: Date.now(), value };
  value.catch(() => { cache = null; });
  return value;
};

const WEEK = 7 * 86_400_000;

/**
 * True only if the lock transaction still holds at least `ada` at the script,
 * under a valid BountyDatum whose refund deadline is no earlier than the
 * bounty's due date (or a week away, if the bounty has none). Without the
 * deadline check a poster could lock with a deadline minutes away and take
 * the money back while someone works on it.
 */
export const isLocked = (locked: LockedEscrows | null, txHash?: string, ada?: number, dueDate?: string, now = Date.now()) => {
  if (!locked || !txHash || !ada) return false;
  const lock = locked.get(txHash);
  if (!lock || lock.deadline === null || lock.creator === null) return false;
  if (lock.lovelace < BigInt(Math.round(ada * 1_000_000))) return false;
  const due = dueDate ? endOfDayMs(dueDate) : null;
  return lock.deadline >= (due ?? now + WEEK) && lock.deadline > now;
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
