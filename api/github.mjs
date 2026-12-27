// The challenges' scores, read from GitHub once a minute for everyone. GitHub only answers each
// visitor 60 times an hour, so asking it from the browser stops working for keen ones.
const API = 'https://api.github.com/repos/Ennyw/Gigsy/';
// Only what the challenge pages need, so this can't be used to fetch anything else.
const ALLOWED = [/^issues\/\d{1,7}$/, /^issues\/comments\/\d{1,15}$/, /^issues\?labels=challenge-list&state=all&creator=github-actions%5Bbot%5D&per_page=10$/];
const slim = (i) => ({ body: i.body, user: { login: i.user?.login } });

export default async function handler(req, res) {
  const path = new URL(req.url, 'https://gigsy-demo.vercel.app').searchParams.get('path') ?? '';
  if (req.method !== 'GET' || !ALLOWED.some((a) => a.test(path))) { res.status(400).json({ error: 'Not something this can read' }); return; }
  try {
    const r = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'gigsy' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    const data = await r.json();
    // Kept for a minute, and the last good answer is used while a new one is fetched, but
    // only for a few minutes: any longer and the first visitor after a quiet spell sees the wrong winner.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=240');
    res.status(200).json(Array.isArray(data) ? data.map(slim) : slim(data));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: `GitHub isn't answering (${e?.message ?? e})` });
  }
}
