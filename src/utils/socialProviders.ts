import { useEffect, useState } from 'react';

export interface Providers { google: boolean; discord: boolean; github: boolean }
const NONE: Providers = { google: false, discord: false, github: false };

/** Which social providers are switched on in Supabase, so we never offer a dead button. */
export const useSocialProviders = () => {
  const [enabled, setEnabled] = useState<Providers | null>(null);
  useEffect(() => {
    const url = process.env.REACT_APP_SUPABASE_URL, key = process.env.REACT_APP_SUPABASE_ANON_KEY;
    if (!url || !key) { setEnabled(NONE); return; }
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((r) => r.json())
      .then((d) => setEnabled({ google: !!d?.external?.google, discord: !!d?.external?.discord, github: !!d?.external?.github }))
      .catch(() => setEnabled(NONE));
  }, []);
  return enabled;
};
