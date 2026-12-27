import { tokens } from '../../theme/enhanced-theme';

/** Fewest tries is five. Working it out by elimination takes ten on average, and never more than fifteen. */
export const rankFor = (tries: number) =>
  tries <= 7 ? 'Master thief' : tries <= 10 ? 'Safecracker' : tries <= 15 ? 'Cat burglar' : 'Stubborn burglar';

export interface Flex { name: string; tries: number; seconds: number }
export const clock = (s: number) => (s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`);

const W = 1200, H = 675;

/** Draws the card people share: 1200 x 675, the shape X shows in full. */
export const drawFlex = async (canvas: HTMLCanvasElement, { name, tries, seconds }: Flex) => {
  // Canvas text falls back silently unless the web fonts are in.
  await Promise.all(['900 90px Unbounded', '700 40px Unbounded', '500 30px Inter', '700 30px Inter'].map((f) => document.fonts.load(f))).catch(() => {});
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  const text = (t: string, x: number, y: number, font: string, fill: string, max?: number) => {
    font += ', system-ui, sans-serif';
    c.font = font; c.fillStyle = fill;
    let size = parseInt(font.split(' ')[1], 10);
    while (max && c.measureText(t).width > max && size > 24) { size -= 2; c.font = font.replace(/\d+px/, `${size}px`); }
    c.fillText(t, x, y, max);
  };
  c.fillStyle = tokens.navy; c.fillRect(0, 0, W, H);

  text('I cracked five', 64, 136, '900 62px Unbounded', '#FFFFFF', 640);
  text('faulty safes', 64, 214, '900 62px Unbounded', '#FFFFFF', 640);
  c.fillStyle = tokens.sun;
  c.beginPath(); c.roundRect(64, 262, 600, 92, 18); c.fill();
  text(rankFor(tries), 90, 323, '900 42px Unbounded', tokens.navy, 548);
  text(name.trim() || 'Anonymous thief', 64, 440, '700 38px Unbounded', '#FFFFFF', 600);
  text(`${tries} ${tries === 1 ? 'try' : 'tries'} in ${clock(seconds)}`, 64, 500, '500 32px Inter', '#C9D4F5');
  text('Gigsy escrow challenge. Think you can do better?', 64, 588, '700 26px Inter', tokens.sun);
  text('gigsy-demo.vercel.app/try-to-break-it', 64, 628, '500 28px Inter', '#C9D4F5');

  // Five open safes, tumbled in a pile.
  const spots: [number, number, number, number, string][] = [
    [890, 140, 140, -9, tokens.sky], [1080, 168, 140, 8, tokens.blush], [850, 332, 150, 6, tokens.mint], [1045, 362, 150, -5, tokens.sun], [960, 540, 156, 3, tokens.sky],
  ];
  spots.forEach(([x, y, s, turn, inside], i) => {
    c.save(); c.translate(x, y); c.rotate((turn * Math.PI) / 180);
    c.fillStyle = tokens.cardano; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * 0.14); c.fill();
    c.fillStyle = inside; c.beginPath(); c.roundRect(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76, s * 0.07); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    text(String(i + 1), 0, s * 0.03, `900 ${Math.round(s * 0.42)}px Unbounded`, tokens.navy);
    // the door, swung open
    c.fillStyle = '#EEF1FB'; c.beginPath(); c.moveTo(-s * 0.38, -s * 0.38); c.lineTo(-s * 0.6, -s * 0.5); c.lineTo(-s * 0.6, s * 0.5); c.lineTo(-s * 0.38, s * 0.38); c.closePath(); c.fill();
    c.restore();
  });
};
