import { useEffect, useState, type RefObject } from 'react';
import { keyframes } from '@emotion/react';

// What the two full-screen openings share (RaceStage and BreakStage).
export const SUN = '#FFD66B', GREY = '#8E9AC4', NAVY = '#0B1B4D';
export const rise = keyframes`from { transform: translateY(105%); } to { transform: none; }`;
export const nudge = keyframes`0%, 100% { transform: none; } 50% { transform: translateY(7px); }`;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** People who ask their device for less motion get a plain version of the page instead. */
export const wantsStill = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The size of the stage, and how far down it sticks: just under the site's header and the countdown. */
export const useStageSize = (stage: RefObject<HTMLDivElement>) => {
  const [size, setSize] = useState({ w: 0, h: 0, top: 0 });
  useEffect(() => {
    const measure = () => {
      const tall = (s: string) => document.querySelector(s)?.getBoundingClientRect().height ?? 0;
      const top = tall('header') + tall('[data-round]'), w = stage.current?.clientWidth ?? 0, h = stage.current?.clientHeight ?? 0;
      setSize((s) => (s.w === w && s.h === h && s.top === top ? s : { w, h, top }));
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, [stage]);
  return size;
};

/** The gold coin. The ADA sign is drawn, because few fonts have it. */
export const drawCoin = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  ctx.fillStyle = '#E0A92E'; ctx.beginPath(); ctx.arc(x, y + r * 0.08, r, 0, 7); ctx.fill();
  ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.lineWidth = r * 0.06; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.stroke();
  ctx.strokeStyle = NAVY; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.13;
  ctx.beginPath(); ctx.moveTo(x - r * 0.34, y + r * 0.42); ctx.lineTo(x, y - r * 0.46); ctx.lineTo(x + r * 0.34, y + r * 0.42); ctx.stroke();
  ctx.lineWidth = r * 0.085; for (const d of [0.02, 0.2]) { ctx.beginPath(); ctx.moveTo(x - r * 0.46, y + r * d); ctx.lineTo(x + r * 0.46, y + r * d); ctx.stroke(); }
};
