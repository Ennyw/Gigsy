// /win/<login> and /win/<login>/<contract>: somebody's win, with its picture as the link preview.
import { SITE, board, esc, winOf } from './_win.mjs';

export const page = (w, url) => {
  const card = `/api/card?who=${encodeURIComponent(w.login)}${w.path.split('/')[3] ? `&what=${encodeURIComponent(w.path.split('/')[3])}` : ''}&v=${w.cost}`, title = `${w.login} ${w.says.replace(/\.$/, '')}`, says = 'Eight Cardano smart contracts, in any language. The cheapest wins. Test network, just for fun.';
  const post = `https://x.com/intent/post?text=${encodeURIComponent(w.tweet)}&url=${encodeURIComponent(SITE + url)}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Gigsy</title><meta name="description" content="${esc(says)}"><meta name="theme-color" content="#0B1B4D"><link rel="icon" href="/favicon.ico">
<meta property="og:type" content="website"><meta property="og:site_name" content="Gigsy"><meta property="og:title" content="${esc(`${w.title}: ${title}`)}"><meta property="og:description" content="${esc(says)}"><meta property="og:url" content="${SITE}${esc(url)}"><meta property="og:image" content="${SITE}${esc(card)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(`${w.title}. ${title}.`)}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800&family=Unbounded:wght@900&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;background:#0B1B4D;color:#fff;font:500 18px/1.5 Inter,system-ui,sans-serif;display:grid;align-content:center;padding:24px 16px}main{width:100%;max-width:960px;margin:auto}header a{font:900 26px/1 Unbounded,sans-serif;letter-spacing:-.05em;color:#fff;text-decoration:none;display:inline-block;padding:9px 0}img{display:block;width:100%;height:auto;aspect-ratio:1200/630;border-radius:20px;margin:14px 0 24px;background:#0A2A9C}h1{font:900 clamp(27px,5.4vw,46px)/1.1 Unbounded,sans-serif;letter-spacing:-.045em;margin:0 0 10px;text-wrap:balance}p{margin:0 0 24px;max-width:56ch}nav{display:flex;flex-wrap:wrap;gap:12px}nav a{flex:1 1 210px;max-width:320px;min-height:56px;display:grid;place-items:center;border-radius:15px;padding:0 20px;font-weight:800;color:#0B1B4D;background:#fff;text-decoration:none}nav a:first-child{background:#FFD66B}nav a:last-child{background:#0052FF;color:#fff}a:focus-visible{outline:3px solid #fff;outline-offset:3px}@media(max-width:560px){nav a{max-width:none;flex-basis:100%}}</style></head>
<body><main><header><a href="/">gigsy</a></header><img src="${esc(card)}" alt="${esc(`${w.title}. ${title}.`)}" width="1200" height="630"><h1>${w.won ? 'Think you can beat that?' : 'Come and join in'}</h1><p>${esc(says)}</p><nav><a href="/challenges">${w.won ? `Take on ${esc(w.login)}` : 'See the challenge'}</a><a href="${esc(post)}" target="_blank" rel="noopener">Post it on X</a><a href="${esc(card)}" download="gigsy-${esc(w.login)}.png">Save the picture</a></nav></main></body></html>`;
};

export default async function handler(req, res) {
  const q = new URL(req.url, SITE).searchParams;
  try {
    const w = winOf(await board(), q.get('who'), q.get('what'));
    if (w) { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=240'); res.status(200).send(page(w, w.path)); return; }
  } catch (e) { console.error(e); }
  res.writeHead(302, { Location: '/challenges', 'Cache-Control': 'no-store' }); res.end();
}
