// Runs after the build. Apps that preview links don't run JavaScript, so each page with its own
// preview needs its own HTML file. vercel.json serves these at the matching addresses.
import { readFileSync, writeFileSync } from 'node:fs';

const PAGES = {
  challenges: ['Break the escrow, or make it cheaper', "Two open challenges to make Cardano escrow safer and cheaper for everyone. Test ADA, so no real money, just bragging rights.", 'card-challenges.png', "Yellow card: Break the escrow. 5,000 test ADA is inside. It isn't real money, just bragging rights."],
  'break-our-escrow': ['Break the escrow', "Find the holes with test ADA, before someone finds them with real money. No cash prize, just bragging rights.", 'card-challenges.png', "Yellow card: Break the escrow. 5,000 test ADA is inside. It isn't real money, just bragging rights."],
  'make-it-cheaper': ['Make escrow cheaper', 'A smaller contract means lower fees for everyone who uses one. No cash prize, just bragging rights.', 'card-cheaper.png', 'Blue card: Make it cheaper.'],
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
