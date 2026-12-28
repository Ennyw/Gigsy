// What both challenge bots share: answer each comment once, and keep the scores in the thread.
const plain = (t) => String(t ?? '').replace(/\r/g, '').trim();

/**
 * Handles every comment the bot hasn't seen. `answer` gives the reply, or null for a comment that
 * isn't an entry. `after` may give one more comment, once the rest are done.
 */
export const serve = async ({ gh, number, read, write, answer, after = async () => null }) => {
  const thread = `issues/${number}`;
  const issue = await gh('GET', thread);
  const state = read(issue.body);
  let saved = issue.body;
  const save = () => { saved = write(state); return gh('PATCH', thread, { body: saved }); };
  let handled = 0;
  for (let page = 1, more = true; more; page++) {
    const list = await gh('GET', `${thread}/comments?per_page=100&page=${page}${state.since ? `&since=${state.since}` : ''}`);
    more = list.length === 100;
    for (const c of list) {
      if (c.id <= state.seen || c.user.type === 'Bot') continue;
      const reply = await answer(state, c);
      state.seen = c.id;
      if (!reply) continue;
      await gh('POST', `${thread}/comments`, { body: reply });
      await save();
      handled++;
    }
    if (page === 1 && list.length && !more) state.since = list[list.length - 1].created_at;
  }
  const news = await after(state);
  if (news) await gh('POST', `${thread}/comments`, { body: news });
  // Also save when only the notes or the wording have changed, so the thread keeps up with the code.
  if (plain(saved) !== plain(write(state))) await save();
  console.log(`${handled} answered${news ? ', and there was news' : ''}`);
};

/** A small client for JSON APIs. */
export const call = async (url, init) => {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`${init.method} ${new URL(url).pathname} said ${r.status}`);
  return r.json();
};
export const github = (repository, token) => (method, path, body) => call(`https://api.github.com/repos/${repository}/${path}`, {
  method, body: body && JSON.stringify(body),
  headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
});
