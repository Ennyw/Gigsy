import { useEffect, useState } from 'react';
import { REPO_URL } from '../config/challenge';
import { explorer, KINDS, LIST_LABEL, NETS, safeLink, onExplorer, type Kind, type Net } from './communityForm';
import { isLogin } from './thread';

const API = REPO_URL.replace('https://github.com/', 'https://api.github.com/repos/'), BOT = 'github-actions[bot]';

/** A challenge someone set, as the bot lists it (scripts/community/bot.mjs). */
export interface Community {
  n: number; title: string; by: string; kind: Kind; net: Net; what: string; ends: string | null; offer: string | null;
  prize: { ref: string; lovelace: number } | null; entries: number; who: string[]; status: 'open' | 'won' | 'taken' | 'closed';
  winner: string | null; proof: string | null; board: number;
}
export interface Entry { by: string; link: string; note: string }
export interface Details { what: string; win: string; target: string | null; link: string | null; entries: Entry[] }

const get = (path: string) => fetch(`${API}/${path}`, { headers: { Accept: 'application/vnd.github+json' } }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
const hidden = (name: string, body: unknown) => { const m = new RegExp(`<!-- ${name} (\\{.*\\}) -->`).exec(String(body ?? '')); return m ? JSON.parse(m[1]) : null; };
const text = (s: unknown) => (typeof s === 'string' ? s : '');

const tidy = (i: any): Community | null => {
  if (!Number.isInteger(i?.n) || !Number.isInteger(i.board) || !isLogin(i.by) || !text(i.title)) return null;
  const net = NETS.find((x) => x === i.net) ?? 'Preprod';
  return {
    n: i.n, board: i.board, title: i.title, by: i.by, net, kind: KINDS.find((k) => k === i.kind) ?? 'Anything', what: text(i.what), ends: text(i.ends) || null, offer: text(i.offer) || null,
    prize: Number.isFinite(i.prize?.lovelace) && onExplorer(text(i.prize.ref), net) ? { ref: i.prize.ref, lovelace: i.prize.lovelace } : null,
    entries: Number(i.entries) || 0, who: (Array.isArray(i.who) ? i.who : []).filter(isLogin),
    status: ['open', 'won', 'taken'].includes(i.status) ? i.status : 'closed', winner: isLogin(i.winner) ? i.winner : null,
    proof: text(i.proof).startsWith(`${explorer(net)}/tx/`) ? i.proof : null,
  };
};

let asked: Promise<Community[]> | null = null;
const loadAll = () => (asked ??= get(`issues?labels=${LIST_LABEL}&state=all&creator=${encodeURIComponent(BOT)}&per_page=10`)
  .then((found: any[]) => ((found[0] && hidden('gigsy-community', found[0].body)?.items) || []).map(tidy).filter((i: Community | null): i is Community => !!i && i.status !== 'closed'))
  .catch((e) => { asked = null; throw e; }));

/** Every challenge people have set: undefined while loading, null if GitHub can't be reached. */
export const useCommunity = () => {
  const [all, setAll] = useState<Community[] | null | undefined>(undefined);
  useEffect(() => { let live = true; loadAll().then((a) => { if (live) setAll(a); }).catch(() => { if (live) setAll(null); }); return () => { live = false; }; }, []);
  return all;
};

/** The whole challenge and its entries, from the bot's comment on it. */
export const useDetails = (c?: Community) => {
  const [d, setD] = useState<Details | null | undefined>(undefined);
  const board = c?.board, net = c?.net ?? 'Preprod';
  useEffect(() => {
    if (!board) return undefined;
    let live = true;
    get(`issues/comments/${board}`).then((r) => {
      const h = r.user?.login === BOT ? hidden('gigsy-entries', r.body) : null;
      if (!h) throw new Error('No entries');
      if (live) setD({
        what: text(h.about?.what), win: text(h.about?.win), target: onExplorer(text(h.about?.target), net), link: safeLink(text(h.about?.link)),
        entries: (h.entries ?? []).filter((e: Entry) => isLogin(e.by) && safeLink(text(e.link))).map((e: Entry) => ({ by: e.by, link: e.link, note: text(e.note) })),
      });
    }).catch(() => { if (live) setD(null); });
    return () => { live = false; };
  }, [board, net]);
  return d;
};

export const adaOf = (lovelace: number) => `${(lovelace / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 2 })} ₳`;
export const dayOf = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
