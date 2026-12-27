import { CHALLENGE } from '../config/challenge';
import { isLogin, useThread } from './thread';

export interface Break { by: string | null; how: string; prize: boolean; proof: string; asked?: boolean; writeup?: string }

/** The break-ins the bot has seen on-chain (scripts/challenge/board.mjs). */
export const parseBreaks = (body: string): Break[] => {
  const m = /<!-- gigsy-scores (\{.*\}) -->/.exec(body);
  return ((m && JSON.parse(m[1]).breaks) || []).filter((b: Break) => /^https:\/\/preprod\.cexplorer\.io\/tx\/[0-9a-f]+$/.test(b.proof) && (!b.by || isLogin(b.by)))
    .map((b: Break) => ({ ...b, writeup: /^https:\/\/github\.com\/Ennyw\/Gigsy\/(pull|issues)\/\d+/.test(b.writeup ?? '') ? b.writeup : undefined }));
};
export const useBreaks = () => useThread(CHALLENGE.thread, parseBreaks);
