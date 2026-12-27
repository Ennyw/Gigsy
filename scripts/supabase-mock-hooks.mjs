// Lets Node load an Edge Function: its npm: imports resolve locally, and supabase-js is an in-memory stand-in.
import { registerHooks } from 'node:module';
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('npm:@supabase/supabase-js')) return { url: new URL('./supabase-mock.mjs', import.meta.url).href, shortCircuit: true };
    if (spec.startsWith('npm:@noble/hashes')) return next('@noble/hashes/blake2b', { ...ctx, parentURL: import.meta.url });
    return next(spec, ctx);
  },
});
