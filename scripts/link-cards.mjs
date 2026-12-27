// Runs after the build. Apps that preview links don't run JavaScript, so each page with its own
// preview needs its own HTML file. vercel.json serves these at the matching addresses.
import { readFileSync, writeFileSync } from 'node:fs';

const PAGES = {
  challenges: ['Break our contract, or make it cheaper', "Two open challenges on Cardano's test network. No real money, just bragging rights. Bring your AI agent.", 'card-challenges.png', "Yellow card: Break our contract. 500 test ADA is inside. It isn't real money, just bragging rights."],
  'break-our-escrow': ['Break our escrow and take 500 test ADA', "Just for fun, on Cardano's test network. Test ADA isn't real money. Bring your AI agent.", 'card-challenges.png', "Yellow card: Break our contract. 500 test ADA is inside. It isn't real money, just bragging rights."],
  'make-it-cheaper': ['Make our Cardano contract cheaper', 'Shrink the fee, keep it safe, and top the leaderboard. No cash prize, just bragging rights.', 'card-cheaper.png', 'Blue card: Make it cheaper.'],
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
