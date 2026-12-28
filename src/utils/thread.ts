import { useEffect, useState } from 'react';
import { fromGitHub } from './github';

const load = (n: number, again = false) => fromGitHub<{ body?: string }>(`issues/${n}`, again).then((issue) => String(issue.body ?? ''));

/**
 * What a challenge's bot has written in its GitHub thread. null until it loads, and if GitHub can't be
 * reached. `every` looks again after that many milliseconds, while someone has the page in front of them.
 */
export const useThread = <T,>(thread: number, parse: (body: string) => T, every = 0): T | null => {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    if (!thread) return undefined;
    let live = true, last = '';
    // Only when something has changed, so nothing on the page starts over for no reason.
    const show = (body: string) => { if (live && body !== last) { last = body; setValue(parse(body)); } };
    load(thread).then(show).catch(() => {});
    const again = every ? setInterval(() => { if (!document.hidden) load(thread, true).then(show).catch(() => {}); }, every) : undefined;
    return () => { live = false; clearInterval(again); };
  }, [thread, parse, every]);
  return value;
};

export const isLogin = (s: unknown): s is string => typeof s === 'string' && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s);
