export const isLogin = (s) => typeof s === 'string' && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s);
/** Somebody's GitHub picture, from a server that lets a page read its pixels. */
export const picture = (login) => `https://avatars.githubusercontent.com/${encodeURIComponent(login)}?s=144`;
