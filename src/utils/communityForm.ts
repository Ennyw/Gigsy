// People's own challenges are GitHub issues made from .github/ISSUE_TEMPLATE/challenge.yml. This is
// how they're written, read and checked. The website and the bot (scripts/community/bot.mjs) share it.
import { REPO_URL } from '../config/challenge';

export const LABEL = 'community-challenge', LIST_LABEL = 'challenge-list';
export const KINDS = ['Break it', 'Make it better', 'Build it', 'Find it', 'Anything'] as const;
export type Kind = typeof KINDS[number];
export const NETS = ['Preprod', 'Mainnet'] as const;
export type Net = typeof NETS[number];

export interface Draft { title: string; kind: Kind; net: Net; what: string; win: string; prize: string; target: string; link: string; ends: string; offer: string }
export const BLANK: Draft = { title: '', kind: 'Break it', net: 'Preprod', what: '', win: '', prize: '', target: '', link: '', ends: '', offer: '' };
export const LONGEST = { title: 80, what: 1500, win: 600, offer: 60 };

/** Each answer's id and heading in the GitHub form, in order. */
const HEADINGS: [Exclude<keyof Draft, 'title'>, string][] = [
  ['kind', 'What kind is it?'], ['net', 'Preprod or mainnet?'], ['what', 'What do people have to do?'], ['win', 'How does someone win?'],
  ['prize', 'Locked ADA to take'], ['target', 'Where is it on the blockchain?'], ['link', 'Code or website'],
  ['ends', 'Last day'], ['offer', 'What do they win?'],
];

const clean = (s: string) => s.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').trim();

/** Reads an issue made with the form. */
export const readIssue = (title: string, body: string): Draft & { agreed: boolean } => {
  const text = `\n${(body ?? '').replace(/\r/g, '')}\n`;
  const spots = [...HEADINGS.map(([, h]) => h), 'Before you post'].reduce<{ at: number; end: number }[]>((all, h) => {
    const mark = `\n### ${h}\n`, at = text.indexOf(mark, all.length ? Math.max(0, all[all.length - 1].end - 1) : 0);
    return [...all, at < 0 ? { at: -1, end: all.length ? all[all.length - 1].end : 0 } : { at, end: at + mark.length }];
  }, []);
  const value = (i: number) => {
    if (spots[i].at < 0) return '';
    const next = spots.slice(i + 1).find((s) => s.at >= 0), v = clean(text.slice(spots[i].end, next ? next.at : undefined));
    return v === '_No response_' ? '' : v;
  };
  const d = { ...BLANK, title: clean(title ?? '').replace(/^challenge:\s*/i, '').replace(/\s+/g, ' ') };
  HEADINGS.forEach(([id], i) => { (d as Record<string, string>)[id] = value(i); });
  d.kind = KINDS.find((k) => k.toLowerCase() === d.kind.toLowerCase()) ?? 'Anything';
  d.net = /^mainnet$/i.test(d.net) ? 'Mainnet' : 'Preprod';
  d.prize = d.prize.replace(/\s/g, '').toLowerCase();
  return { ...d, agreed: (value(HEADINGS.length).match(/-\s*\[x\]/gi) ?? []).length >= 2 };
};

export const explorer = (net: Net) => (net === 'Mainnet' ? 'https://cexplorer.io' : 'https://preprod.cexplorer.io');
/** A transaction hash or address on that network's explorer, or null. */
export const onExplorer = (s: string, net: Net): string | null => {
  const v = s.trim(), starts = net === 'Mainnet' ? /^addr1[a-z0-9]{50,120}$/ : /^addr_test1[a-z0-9]{50,120}$/;
  if (/^[0-9a-f]{64}(#\d+)?$/i.test(v)) return `${explorer(net)}/tx/${v.slice(0, 64).toLowerCase()}`;
  if (starts.test(v)) return `${explorer(net)}/address/${v}`;
  return null;
};
/** An ordinary https link, or null. */
export const safeLink = (s: string): string | null => {
  try { const u = new URL(s.trim()); return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.') ? u.href : null; } catch { return null; }
};

export const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
export const hasEnded = (ends: string | null | undefined, now = Date.now()) => !!ends && ends < today(now);

type Problems = Partial<Record<keyof Draft, string>>;
/** What has to change before a challenge can go up. */
export const problemsWith = (d: Draft, now = Date.now()): Problems => {
  const p: Problems = {}, size = (s: string) => s.trim().length;
  if (size(d.title) < 4) p.title = 'Give it a name.';
  else if (size(d.title) > LONGEST.title) p.title = `Keep the name under ${LONGEST.title} characters.`;
  if (size(d.what) < 20) p.what = 'Say what people have to do.';
  else if (size(d.what) > LONGEST.what) p.what = `Keep this under ${LONGEST.what} characters. Link to the rest.`;
  if (size(d.win) < 10) p.win = 'Say how someone wins.';
  else if (size(d.win) > LONGEST.win) p.win = `Keep this under ${LONGEST.win} characters.`;
  if (d.prize && !/^[0-9a-f]{64}#\d{1,3}$/i.test(d.prize.trim())) p.prize = 'Use the transaction hash, then # and the output number, like abc…123#0.';
  if (d.target && !onExplorer(d.target, d.net)) p.target = `Use a transaction hash, or a ${d.net} address (${d.net === 'Mainnet' ? 'addr1' : 'addr_test1'}…).`;
  if (d.link && !safeLink(d.link)) p.link = 'Use a full link that starts with https://';
  if (size(d.offer) > LONGEST.offer) p.offer = `Keep this under ${LONGEST.offer} characters.`;
  if (d.ends && (!/^\d{4}-\d{2}-\d{2}$/.test(d.ends) || Number.isNaN(Date.parse(d.ends)))) p.ends = 'Write the day like 2027-01-31.';
  else if (hasEnded(d.ends, now)) p.ends = 'That day has passed.';
  // A test network challenge must never point people at real money.
  if (d.net === 'Preprod') (['title', 'what', 'win', 'target'] as const).forEach((k) => { if (/\b(addr1|stake1)[a-z0-9]{20,}/i.test(d[k])) p[k] = "That's a mainnet address, but this challenge is on Preprod."; });
  // Nor may anyone be sent to break a contract with other people's ADA in it: the prize shows it's theirs.
  else if (d.kind === 'Break it' && !d.prize) p.prize = 'To set a "Break it" on mainnet, lock your own ADA in the contract as the prize.';
  return p;
};

/** GitHub's new issue page, with everything filled in. */
export const issueLink = (d: Draft) => {
  const q = new URLSearchParams({ template: 'challenge.yml', title: d.title.trim() });
  HEADINGS.forEach(([id]) => { const v = d[id].trim(); if (v) q.set(id, v); });
  return `${REPO_URL}/issues/new?${q}`;
};
