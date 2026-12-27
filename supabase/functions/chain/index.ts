// Read-only relay from the browser to Koios (the Cardano chain API).
//
// Koios stopped sending CORS headers, so browsers can no longer call it
// directly. The app's Lucid provider and escrow check call this function
// instead: /functions/v1/chain/<endpoint> is forwarded to Koios /<endpoint>.
//
// Only the endpoints Lucid and Gigsy use are allowed. Network follows the
// CARDANO_NETWORK secret (Preprod unless it is "Mainnet"). An optional
// KOIOS_API_TOKEN secret (free at koios.rest) raises the rate limit, since all
// visitors now share this function's IP.
import { corsHeaders } from '../_shared/cors.ts';

const MAINNET = Deno.env.get('CARDANO_NETWORK') === 'Mainnet';
const BASE = MAINNET ? 'https://api.koios.rest/api/v1' : 'https://preprod.koios.rest/api/v1';
const TOKEN = Deno.env.get('KOIOS_API_TOKEN');

const ALLOWED = new Set([
  'tip', 'epoch_params', 'address_info', 'address_utxos', 'account_info',
  'asset_addresses', 'datum_info', 'tx_info', 'submittx', 'ogmios',
]);
const MAX_BODY = 128 * 1024;

Deno.serve(async (req) => {
  const base = corsHeaders(req);
  const cors = {
    ...base,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    // Lucid adds these tracing headers to every request, so browsers ask for them.
    'Access-Control-Allow-Headers': `${base['Access-Control-Allow-Headers']}, b3, traceparent`,
  };
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const reply = (status: number, error: string) =>
    new Response(JSON.stringify({ error }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

  if (req.method !== 'GET' && req.method !== 'POST') return reply(405, 'Method not allowed');
  const url = new URL(req.url);
  const parts = url.pathname.split('/').filter(Boolean);
  const endpoint = parts[parts.indexOf('chain') + 1];
  if (!endpoint || !ALLOWED.has(endpoint) || parts.length > parts.indexOf('chain') + 2) return reply(404, 'Unknown endpoint');

  const headers: Record<string, string> = { Accept: req.headers.get('Accept') ?? 'application/json' };
  const type = req.headers.get('Content-Type');
  if (type) headers['Content-Type'] = type;
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

  let body: ArrayBuffer | undefined;
  if (req.method === 'POST') {
    body = await req.arrayBuffer();
    if (body.byteLength > MAX_BODY) return reply(413, 'Request too large');
  }

  try {
    const upstream = await fetch(`${BASE}/${endpoint}${url.search}`, { method: req.method, headers, body });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
    });
  } catch {
    return reply(502, 'Chain API unreachable');
  }
});
