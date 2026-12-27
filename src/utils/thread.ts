import { useEffect, useState } from 'react';
import { REPO_URL } from '../config/challenge';

const API = REPO_URL.replace('https://github.com/', 'https://api.github.com/repos/');
const asked: Record<number, Promise<string>> = {};
const load = (n: number) => (asked[n] ??= fetch(`${API}/issues/${n}`, { headers: { Accept: 'application/vnd.github+json' } })
  .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then((issue) => String(issue.body ?? ''))
  .catch((e) => { delete asked[n]; throw e; }));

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
