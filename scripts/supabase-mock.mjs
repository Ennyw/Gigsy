// The few supabase-js calls wallet-auth makes, over plain arrays.
export const db = { profiles: [], wallet_auth_nonces: [], users: [] };
let n = 0;
function from(table) {
  const tests = []; let patch, drop, add;
  const run = () => {
    if (add) { db[table].push({ used_at: null, ...add }); return { data: null, error: null }; }
    const rows = db[table].filter((r) => tests.every((t) => t(r)));
    if (drop) { db[table] = db[table].filter((r) => !rows.includes(r)); return { data: null, error: null }; }
    if (patch) {
      const clash = ['cardano_address', 'wallet_identity'].find((k) => patch[k] && db[table].some((r) => !rows.includes(r) && r[k] === patch[k]));
      if (clash) return { data: null, error: { code: '23505', message: `duplicate key value violates unique constraint "profiles_${clash}_unique"` } };
      rows.forEach((r) => Object.assign(r, patch));
    }
    return { data: rows, error: null };
  };
  const q = {
    select: () => q, insert: (r) => ((add = r), q), update: (p) => ((patch = p), q), delete: () => ((drop = true), q),
    eq: (k, v) => (tests.push((r) => r[k] === v), q), is: (k, v) => (tests.push((r) => r[k] === v), q),
    lt: (k, v) => (tests.push((r) => r[k] < v), q), gt: (k, v) => (tests.push((r) => r[k] > v), q),
    maybeSingle: async () => { const r = run(); return { ...r, data: r.data?.[0] ?? null }; },
    then: (ok, no) => Promise.resolve(run()).then(ok, no),
  };
  return q;
}
export const signUp = (email) => { const u = { id: `user${++n}`, email }; db.users.push(u); db.profiles.push({ user_id: u.id, wallet_identity: null, cardano_address: null }); return u; };
export const createClient = () => ({
  from,
  auth: {
    getUser: async (jwt) => ({ data: { user: db.users.find((u) => `jwt-${u.id}` === jwt) ?? null } }),
    admin: {
      getUserById: async (id) => ({ data: { user: db.users.find((u) => u.id === id) }, error: null }),
      createUser: async ({ email }) => (db.users.some((u) => u.email === email) ? { error: { message: 'A user with this email address has already been registered' } } : { data: { user: signUp(email) }, error: null }),
      generateLink: async ({ email }) => { const user = db.users.find((u) => u.email === email); return { data: { user, properties: { hashed_token: `token-for-${user.id}` } }, error: null }; },
    },
  },
});
