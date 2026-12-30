// Draws the picture for /win/<login>. See _win.mjs.
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { board, facesOf, picture, winOf } from './_win.mjs';

const FONTS = ['inter-500', 'inter-700', 'unbounded-900'].map((f) => path.join(process.cwd(), 'api', '_fonts', `${f}.ttf`));
export const png = (svg) => new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng();

export default async function handler(req, res) {
  const q = new URL(req.url, 'https://gigsy-demo.vercel.app').searchParams;
  try {
    const w = winOf(await board(), q.get('who'), q.get('what')); if (!w) { res.writeHead(302, { Location: '/card-round-3.png', 'Cache-Control': 'public, max-age=0, s-maxage=60' }); res.end(); return; }
    const image = png(picture(w, await facesOf(w)));
    res.setHeader('Content-Type', 'image/png'); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=600'); res.status(200).send(image);
  } catch (e) { console.error(e); res.writeHead(302, { Location: '/card-round-3.png', 'Cache-Control': 'no-store' }); res.end(); }
}
