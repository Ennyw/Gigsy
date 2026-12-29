// What has happened in Round 2, from the thread the bot keeps. Every contract comes from the bot's own
// reply to it, because people can change their comments.
import { REPO_URL, ROUND2 } from '../src/config/challenge.ts';
import { fromGitHub } from '../src/utils/github.ts';
import { isLogin } from './names.js';

// What people said they changed, in plain words. Anyone not in here gets their numbers instead.
const TRICKS = {
  b692b6d8f552: 'One search does two jobs: checking who signed, then finding the payment.',
  '5c48a25ad76b': 'Hands the signatures straight to the search, so there’s less to unpack.',
  '19df422233fb': 'One search does all three jobs, and the last checks share a single step.',
  '48c067081b08': 'Wrote the rules in SPARK, then trimmed the result by hand.',
  '8927b9c30ea8': 'Tells an award from a refund by counting what it’s given, and checks the winner is a person in one move.',
  d4f404a7f92f: 'Threw out the last fixed value. It builds that from bits of the transaction itself.',
};

const comment = (id) => fromGitHub(`issues/comments/${id}`).then((c) => String(c.body ?? ''));
// A contract never changes once the bot has judged it, so each one is only ever fetched once.
const KEEP = (id) => `gigsy-arena:contract:${id}`, kept = (id) => { try { const c = JSON.parse(localStorage.getItem(KEEP(id)) ?? 'null'); return c?.hex && c.bytes ? { ...c, trick: TRICKS[id] ?? '' } : null; } catch { return null; } };
const contracts = {};
const contract = (e) => (contracts[e.id] ??= (async () => {
  const old = kept(e.id); if (old) return old;
  const words = comment(/issuecomment-(\d+)$/.exec(e.url)?.[1]).catch(() => null), reply = await comment(e.reply), hex = /<!-- gigsy-contract ([0-9a-f]+) -->/.exec(reply)?.[1], n = /\((\d+) bytes, (\d+) mem, (\d+) cpu\)/.exec(reply), checks = /all ([\d,]+) transactions/.exec(reply);
  if (!hex || !n) throw new Error(`No contract in ${e.reply}`);
  const said = await words, made = /\b(?:made|built|written) with (claude code|codex|cursor|gemini cli|copilot)\b/i.exec(said ?? '')?.[1];
  const c = { id: e.id, hex, bytes: +n[1], mem: +n[2], cpu: +n[3], cost: e.award, checks: checks ? +checks[1].replace(/,/g, '') : 0, made: made?.replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace('Cli', 'CLI') ?? '', trick: TRICKS[e.id] ?? '' };
  if (said !== null) try { localStorage.setItem(KEEP(e.id), JSON.stringify(c)); } catch { /* fine without */ }
  return c;
})().catch((x) => { delete contracts[e.id]; throw x; }));

// Gigsy's own copy of the thread can be a minute old, so when somebody has seen something new this asks GitHub itself.
export const fresh = (path) => fetch(`${REPO_URL.replace('github.com', 'api.github.com/repos')}/${path}`, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });

/** Everyone who has held the crown, oldest first, with the contract under it at the time, and everybody's entries. */
export const readRound = async (now = false) => {
  const body = String((await (now ? fresh(`issues/${ROUND2.thread}`) : fromGitHub(`issues/${ROUND2.thread}`, true))).body ?? ''), m = /<!-- gigsy-round-2 (\{.*\}) -->/.exec(body), s = m ? JSON.parse(m[1]) : {}, entries = s.entries ?? [], out = [];
  // All at once. One at a time took ten trips to GitHub before anybody saw anything.
  await Promise.all(entries.filter((e) => (s.reigns ?? []).some((r) => r.login === e.login && r.award === e.award) || e.id === s.crown?.entry).map((e) => contract(e).catch(() => {})));
  let under = null;
  for (const [i, r] of (s.reigns ?? []).entries()) {
    if (!isLogin(r.login)) continue;
    const theft = r.how === 'robbery' ? (s.thefts ?? []).find((t) => t.login === r.login && t.at === r.at) : null, last = i === s.reigns.length - 1;
    // A thief's fix is under the crown from then on. Until there is one, it's the contract they broke.
    const e = r.award === null ? null : last && s.crown?.entry ? entries.find((x) => x.id === s.crown.entry) : entries.find((x) => x.login === r.login && x.award === r.award);
    if (!e && !under) continue;
    if (e) under = { ...(await contract(e)), url: /^https:\/\/github\.com\//.test(e.url) ? e.url : '' };
    out.push({ ...under, who: r.login, at: r.at, how: r.how, from: theft?.from ?? '', held: theft?.held ?? 0, fixBy: last && !s.crown?.entry ? s.crown?.fixBy ?? '' : '' });
  }
  const field = entries.filter((e) => isLogin(e.login) && e.award > 0).map((e) => ({ who: e.login, cost: e.award, at: e.at, down: e.down ?? '' }));
  return { reigns: out, field, tries: s.tries ?? 0, empty: !s.crown };
};
