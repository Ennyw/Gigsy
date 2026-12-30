// Your own public commits, straight from GitHub, for you to see while you play. Nobody else is shown them,
// and they're worth nothing in the race: only contracts and robberies count.
import { isLogin } from './names.js';

const API = 'https://api.github.com/', line = (m) => String(m ?? '').split('\n')[0].trim().slice(0, 120);
/**
 * GitHub's answers as [{ sha, text, repo, at }], newest first. Anybody can put your name on a commit in a repo of
 * theirs, so only the ones in your own repos are kept.
 */
export const mineOnly = (login, items) => (Array.isArray(items) ? items : []).map((c) => {
  const [, owner = '', repo = ''] = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/commit\//.exec(c?.html_url ?? '') ?? [];
  return { sha: c?.sha, text: line(c?.commit?.message), repo, owner, by: c?.author?.login ?? '', at: c?.commit?.committer?.date ?? '' };
}).filter((c) => c.sha && c.text && [c.owner, c.by].every((n) => n.toLowerCase() === login.toLowerCase()) && Number.isFinite(Date.parse(c.at)) && Date.parse(c.at) < Date.now() + 60_000)
  .filter((c, i, all) => all.findIndex((x) => x.sha === c.sha) === i).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map(({ sha, text, repo, at }) => ({ sha, text, repo, at }));

const ask = async (path) => { const r = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
let noCopy = false, turn = 0;
/** The latest few, or null if GitHub can't be reached. Their copy of Gigsy is asked too, since search leaves copies out. */
export const readCommits = async (login) => {
  if (!isLogin(login)) return null;
  const n = encodeURIComponent(login), copy = !noCopy && turn++ % 2 === 0;
  const [all, ours] = await Promise.all([
    ask(`search/commits?q=author:${n}+user:${n}&sort=committer-date&order=desc&per_page=5`).then((d) => d.items, () => null),
    copy ? ask(`repos/${n}/Gigsy/commits?author=${n}&per_page=5`).catch((e) => { if (e.message === '404') noCopy = true; return null; }) : null,
  ]);
  return all || ours ? mineOnly(login, [all, ours].filter(Array.isArray).flat()) : null;
};
