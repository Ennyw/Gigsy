// Tries people's transactions with the challenge's own judge, away from the page so the picture stays smooth.
import { checker } from './engine.js';
let check = null;
onmessage = ({ data }) => { if (data.start) check = checker(...data.start); else postMessage({ said: check(data.tx) }); };
