// Runs after the build. Apps that preview links don't run JavaScript, so each page with its own
// preview needs its own HTML file. vercel.json serves these at the matching addresses.
import { readFileSync, writeFileSync } from 'node:fs';

const PAGES = {
  challenges: ['Get robbed? Rob it back.', "Post the cheapest escrow contract and take the crown. If someone finds a hole in it, the crown is theirs. Test ADA only, just bragging rights.", 'card-round-2.png', 'Get robbed? Rob it back. A gold crown under a spotlight.'],
  'round-1': ['How Round 1 went', 'Thirty hours, two break-ins, and an escrow contract that got 80% cheaper to use.', 'card-round-1.png', 'Round 1 results. ramosn won with a payout at 0.0126 ADA, down from 0.0635.'],
};

const html = readFileSync('build/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
for (const [path, [title, says, image, alt]] of Object.entries(PAGES)) {
  let page = html;
  const set = (find, value) => {
    if (!find.test(page)) throw new Error(`index.html has no ${find}`);
    page = page.replace(find, (_, before, after) => before + esc(value) + after);
  };
  const meta = (name) => new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`);
  set(/(<title>)[^<]*(<\/title>)/, `${title} | Gigsy`);
  set(meta('description'), says);
  set(meta('og:title'), title);
  set(meta('og:description'), says);
  set(meta('og:url'), `https://gigsy-demo.vercel.app/${path}`);
  set(meta('og:image'), `https://gigsy-demo.vercel.app/${image}`);
  set(meta('og:image:alt'), alt);
  writeFileSync(`build/${path}.html`, page);
}
console.log(`Link previews: ${Object.keys(PAGES).join(', ')}`);
