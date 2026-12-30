// The picture people share when they're winning Challenge 3. What's on it only ever comes from the
// board that the bot keeps on GitHub, so nobody can make one up.
import { crown, players, table } from '../scripts/round3/game.mjs';

export const SITE = 'https://gigsy-demo.vercel.app', THREAD = 78;
const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;
const num = (n) => Number(n).toLocaleString('en-GB'), nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const same = (a, b) => a.toLowerCase() === b.toLowerCase(), off = (cost, ours) => `${((1 - cost / ours) * 100).toFixed(1)}%`;

/** The bot's own notes, from the end of the thread. */
export const readBoard = (body) => {
  const m = /<!-- gigsy-round-3 (\{.*\}) -->/.exec(body ?? ''); if (!m) return null;
  const s = JSON.parse(m[1]), levels = s.levels ?? []; return { s: { ...s, entries: s.entries ?? [], clans: s.clans ?? {} }, levels, par: Object.fromEntries(levels.map((l) => [l.id, l.par])) };
};
export const board = async () => {
  // Through our own reader, so GitHub is asked once a minute at most.
  const r = await fetch(`${SITE}/api/github?path=${encodeURIComponent(`issues/${THREAD}`)}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`The board didn't load (${r.status})`);
  return readBoard((await r.json()).body);
};

/**
 * What there is to show off: { login, title, cost, ours, says, tweet, won, steps, path }, or null if they aren't on the board.
 * `what` is a contract's id. Without one it's the race if they lead it, then their best crown, then their place in the race.
 */
export const winOf = (b, who, what) => {
  if (!b || !LOGIN.test(who ?? '')) return null; const { s, levels, par } = b, race = players(s, levels.map((l) => l.id), par), at = race.findIndex((p) => same(p.name, who)); if (at < 0) return null;
  const login = race[at].name, start = levels.reduce((n, l) => n + l.par, 0), crowns = levels.filter((l) => { const c = crown(s, l.id, par); return c && same(c.login, login); }), leads = at === 0 && race[0].total < start;
  const level = what ? levels.find((l) => l.id === what) : leads ? null : [...crowns].sort((x, y) => crown(s, x.id, par).cost / x.par - crown(s, y.id, par).cost / y.par)[0]; if (what && !level) return null;
  if (level) {
    const list = table(s, level.id), k = list.findIndex((e) => same(e.login, login)); if (k < 0) return null; const e = list[k], won = k === 0 && e.cost < level.par, lang = e.lang ? ` in ${e.lang}` : '', wrote = e.lang ? ` Written in ${e.lang}.` : '';
    return { login, won, title: level.name, cost: e.cost, ours: level.par, path: `/win/${login}/${level.id}`, note: 'a Cardano smart contract', steps: list.filter((x) => x === e || x.cost < level.par).map((x) => ({ login: x.login, cost: x.cost })).reverse(),
      says: won ? `holds the crown, ${off(e.cost, level.par)} cheaper than the original.${wrote}` : `is ${nth(k + 1)}, ${k ? `${num(e.cost - list[0].cost)} behind ${list[0].login}` : 'but the original is still cheaper'}.${wrote}`,
      tweet: won ? `I hold the crown for "${level.name}" on Cardano: ${num(e.cost)} lovelace, ${off(e.cost, level.par)} cheaper than the original.${wrote} Beat it.` : `I'm ${nth(k + 1)} on "${level.name}", a Cardano contract you can write in any language. Come and beat me.` };
  }
  const p = race[at], n = crowns.length, has = n ? `, with ${n} of the ${levels.length} crowns` : '';
  return { login, won: leads, title: leads ? 'Leading the race' : 'In the race', cost: p.total, ours: start, path: `/win/${login}`, note: `${levels.length} Cardano smart contracts`, steps: race.map((x) => ({ login: x.name, cost: x.total })).reverse(),
    says: leads ? `leads, ${off(p.total, start)} cheaper than the originals${has}.` : `is ${nth(at + 1)} of ${race.length}${has}.`,
    tweet: leads ? `I'm leading the Gigsy race: ${levels.length} Cardano smart contracts, ${off(p.total, start)} cheaper than the originals${has}. Catch me.` : `I'm ${nth(at + 1)} in the Gigsy race${has}: ${levels.length} Cardano smart contracts, any language. Come and beat me.` };
};

const CROWN = 'M-26 14 L-30 -14 L-14 -1 L0 -22 L14 -1 L30 -14 L26 14 Z';
/** `faces` is { login: a data: address }. Anybody without one gets their initial. */
export const picture = (w, faces = {}) => {
  // The last few, and always whoever it's about.
  const most = 9, all = w.steps, me = all.findIndex((x) => same(x.login, w.login)), from = Math.max(0, Math.min(all.length - most, me)), steps = all.slice(from, from + most), n = steps.length;
  const L = 84, R = 1006, TOP = 412, LOW = 528, high = Math.max(w.ours, ...steps.map((x) => x.cost)), low = Math.min(...steps.map((x) => x.cost)), y = (c) => TOP + (high === low ? .5 : (high - c) / (high - low)) * (LOW - TOP), x = (i) => L + ((i + 1) / n) * (R - L);
  let line = `M0 ${y(w.ours)} H${L}`, h = y(w.ours); steps.forEach((s, i) => { const to = y(s.cost), r = Math.min(20, Math.abs(to - h) / 2), edge = x(i) - ((R - L) / n) * .5, d = Math.sign(to - h); line += r ? ` H${edge - r} Q${edge} ${h} ${edge} ${h + r * d} V${to - r * d} Q${edge} ${to} ${edge + r} ${to}` : ''; line += ` H${x(i)}`; h = to; });
  const face = (login, cx, cy, r, ring, k) => `<clipPath id="f${k}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + ring}" fill="${same(login, w.login) ? '#FFD66B' : '#ffffff'}"/>${faces[login] ? `<image href="${faces[login]}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#f${k})" preserveAspectRatio="xMidYMid slice"/>` : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0B1B4D"/><text x="${cx}" y="${cy + r * .36}" font-family="Unbounded" font-weight="900" font-size="${r}" fill="#fff" text-anchor="middle">${esc(login[0].toUpperCase())}</text>`}`;
  const big = num(w.cost), size = big.length > 6 ? 142 : 156, name = w.login.length > 22 ? 36 : 46;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1B4D"/><stop offset=".55" stop-color="#0A2A9C"/><stop offset="1" stop-color="#0052FF"/></linearGradient><linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD66B" stop-opacity=".34"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#b)"/>
<path d="${line} H1200 V630 H0 Z" fill="url(#u)"/><path d="${line}" fill="none" stroke="#FFD66B" stroke-width="7" stroke-linejoin="round"/>
<path d="M${x(n - 1)} ${h} H1118" stroke="#ffffff" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>
<text x="64" y="84" font-family="Unbounded" font-weight="900" font-size="42" letter-spacing="-1.5" fill="#fff">${esc(w.title)}<tspan font-family="Inter" font-weight="500" font-size="26" letter-spacing="0" dx="18">${esc(w.note)}</tspan></text>
<rect x="926" y="40" width="210" height="60" rx="30" fill="#FFD66B"/><text x="1031" y="79" font-family="Inter" font-weight="700" font-size="25" fill="#0B1B4D" text-anchor="middle">${w.won ? 'Take the crown' : 'Beat them'}</text>
<text x="56" y="${84 + size * .95}" font-family="Unbounded" font-weight="900" font-size="${size}" letter-spacing="${-size * .055}" fill="#fff">${big}<tspan font-family="Inter" font-weight="700" font-size="34" letter-spacing="0" dx="26">lovelace</tspan></text>
${face(w.login, 94, 292, 28, 4, 'me')}${w.won ? `<path transform="translate(166 292) scale(.72)" d="${CROWN}" fill="#FFD66B"/>` : ''}
<text x="${w.won ? 202 : 142}" y="${292 + name * .35}" font-family="Unbounded" font-weight="900" font-size="${name}" letter-spacing="-1.5" fill="#FFD66B">${esc(w.login)}</text>
<text x="64" y="354" font-family="Inter" font-weight="500" font-size="27" fill="#fff">${esc(w.says)}</text>
<circle cx="${L - 12}" cy="${y(w.ours)}" r="30" fill="#fff"/><circle cx="${L - 12}" cy="${y(w.ours)}" r="26" fill="#0052FF"/><path transform="translate(${L - 32} ${y(w.ours) - 20}) scale(1.66)" d="M7 18.5L12 5l5 13.500M5.5 11h13M5 14.200h14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
${steps.map((s, i) => { const mine = same(s.login, w.login); return face(s.login, x(i), y(s.cost), mine ? 40 : 28, mine ? 6 : 4, i); }).join('')}
${w.won ? `<path transform="translate(${x(n - 1)} ${h - 66})" d="${CROWN}" fill="#FFD66B"/>` : ''}
<circle cx="1118" cy="${h}" r="33" fill="#0A2A9C" stroke="#fff" stroke-width="4" stroke-dasharray="7 7"/><text x="1118" y="${h + 12}" font-family="Unbounded" font-weight="900" font-size="34" fill="#fff" text-anchor="middle">?</text>
<text x="1118" y="${h + 64 > 612 ? h - 48 : h + 64}" font-family="Inter" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">You?</text>
<text x="64" y="608" font-family="Inter" font-weight="700" font-size="24" fill="#fff">gigsy-demo.vercel.app<tspan font-weight="500" dx="16">Cardano’s test network, just for fun</tspan></text>
</svg>`;
};
/** Their GitHub pictures, for everybody the picture can show. */
export const facesOf = async (w) => Object.fromEntries((await Promise.all([...new Set([w.login, ...w.steps.slice(-40).map((x) => x.login)])].map(async (login) => {
  try { const r = await fetch(`https://github.com/${login}.png?size=160`, { signal: AbortSignal.timeout(4000) }), kind = r.headers.get('content-type') ?? ''; if (!r.ok || !/^image\/(png|jpeg)/.test(kind)) return null; return [login, `data:${kind.split(';')[0]};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`]; } catch { return null; }
}))).filter(Boolean));
