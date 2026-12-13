// Where to go after signing in. A page that needs sign-in links to
// /auth/login?next=/some/path; the path is kept for the OAuth round trip too.
const KEY = 'gigsy.afterSignIn';

/** Only same-site paths, so the parameter cannot send people elsewhere. */
const safe = (path: string | null | undefined) =>
  path && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') && !path.startsWith('/auth') ? path : null;

export const rememberNext = (search: string) => {
  const next = safe(new URLSearchParams(search).get('next'));
  if (next) sessionStorage.setItem(KEY, next);
};

/** The remembered path (cleared once read), or /profile. */
export const takeNext = () => {
  const next = safe(sessionStorage.getItem(KEY));
  sessionStorage.removeItem(KEY);
  return next ?? '/profile';
};

export const signInLink = (path: string) => `/auth/login?next=${encodeURIComponent(path)}`;
