import type { Bounty } from '../../supabase/content';
import type { LedgerItem } from '../listing/ListingPage';
import { isLocked, type LockedEscrows } from '../../utils/escrowCheck';

export const formatAdaAmount = (ada: number) =>
  `${ada.toLocaleString(undefined, { maximumFractionDigits: 2 })} ₳`;

/** The made-up teams from scripts/seed.mjs. Their posts are labelled, so nobody takes them for real work. */
const SAMPLE_TEAMS = ['Lumen Labs', 'Tidepool Wallet', 'Kestrel Stake Pool', 'Basalt Infra', 'Harbor DAO'];
export const isSample = (company?: string | null) => SAMPLE_TEAMS.includes(company ?? '');

/**
 * What a bounty pays, and whether that amount is locked in escrow. "Escrowed"
 * needs the lock to be found on-chain (`locked`), not just the poster's flag.
 */
export const bountyReward = (b: Bounty, locked: LockedEscrows | null): { label: string; escrowed: boolean } => {
  if (b.is_contract_backed && b.contract_amount) {
    const amount = Number(b.contract_amount);
    return { label: formatAdaAmount(amount), escrowed: isLocked(locked, b.contract_tx_hash, amount, b.deadline) };
  }
  if (b.payment_amount) return { label: formatAdaAmount(Number(b.payment_amount)), escrowed: false };
  if (b.payment) return { label: b.payment, escrowed: false };
  return { label: 'Not stated', escrowed: false };
};

export const formatDue = (deadline?: string) => {
  if (!deadline) return 'No deadline';
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return deadline;
  return `Due ${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`;
};

export const bountyToItem = (b: Bounty, locked: LockedEscrows | null): LedgerItem => {
  const reward = bountyReward(b, locked);
  return {
    id: b.id,
    href: `/bounties/${b.id}`,
    title: b.title,
    subtitle: [b.company, b.category].filter(Boolean).join(', '),
    when: formatDue(b.deadline),
    amount: reward.label,
    tag: reward.escrowed ? 'In escrow' : isSample(b.company) ? 'Sample' : undefined,
    category: b.category,
    searchText: [b.title, b.company, b.description, ...(b.skills ?? [])].join(' ').toLowerCase(),
  };
};
