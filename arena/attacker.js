// Runs the attacks away from the page, so the picture stays smooth.
import { attacker } from './engine.js';
let a = null, on = true, duty = .4, n = 0, at = 0, r = null;
const loop = () => {
  if (!on) { setTimeout(loop, 300); return; }
  const end = performance.now() + 30;
  do { r = a.step(); n++; } while (!r.broke && performance.now() < end);
  if (r.broke || performance.now() - at > 220) { postMessage({ n, r }); n = 0; at = performance.now(); }
  if (!r.broke) setTimeout(loop, 30 / duty - 30);
};
onmessage = ({ data }) => {
  if (data.start) { a = attacker(...data.start); at = performance.now(); loop(); } else if (data.tx) postMessage({ said: a.check(data.tx) }); else ({ on, duty } = data);
};
