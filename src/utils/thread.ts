import { useEffect, useState } from 'react';
import { fromGitHub } from './github';

const load = (n: number) => fromGitHub<{ body?: string }>(`issues/${n}`).then((issue) => String(issue.body ?? ''));

/** What a challenge's bot has written in its GitHub thread. null until it loads, and if GitHub can't be reached. */
export const useThread = <T,>(thread: number, parse: (body: string) => T): T | null => {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    if (!thread) return undefined;
    let live = true;
    load(thread).then((body) => { if (live) setValue(parse(body)); }).catch(() => {});
    return () => { live = false; };
  }, [thread, parse]);
  return value;
};

export const isLogin = (s: unknown): s is string => typeof s === 'string' && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s);
