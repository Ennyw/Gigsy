import { useEffect, useState, type RefObject } from 'react';
import { keyframes } from '@emotion/react';

// Small helpers for the full-screen opening (HeistStage).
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
