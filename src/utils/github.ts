import { REPO_URL } from '../config/challenge';

const API = REPO_URL.replace('https://github.com/', 'https://api.github.com/repos/'), FRESH = 60_000;
const read = (url: string) => fetch(url, { headers: { Accept: 'application/json' } }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
const asked: Record<string, Promise<unknown> | undefined> = {};

/**
 * Reads the scores GitHub holds. Answers are kept for a minute, and the last one is used when no new
 * one can be had. A page only asks once, unless it wants to look `again`.
 */
export const fromGitHub = <T,>(path: string, again = false): Promise<T> => ((again ? asked[path] = undefined : asked[path]) ?? (asked[path] = (async () => {
  const key = `gigsy-github:${path}`;
  let old: { at: number; data: T } | null = null;
  try { old = JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { /* storage can be off */ }
  if (old && Date.now() - old.at < FRESH && Date.now() >= old.at) return old.data;
  try {
    // Gigsy's own server first, which asks once for everyone (api/github.mjs), then GitHub itself.
    const data = await read(`/api/github?path=${encodeURIComponent(path)}`).catch(() => read(`${API}/${path}`)) as T;
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch { /* fine without */ }
    return data;
  } catch (e) {
    delete asked[path];
    if (old) return old.data;
    throw e;
  }
})())) as Promise<T>;
