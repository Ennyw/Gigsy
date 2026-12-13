// blockfrost-proxy: forwards Lucid's chain queries to Blockfrost **Preprod**,
// so the Blockfrost key stays in function secrets.
//
// Secret: BLOCKFROST_PREPROD_KEY (must start with "preprod"; anything else is
// refused, so this function can never talk to mainnet).
//
// Deploy with verify_jwt = false: Lucid's Blockfrost provider only sends
// `project_id` and `lucid` headers, never a Supabase JWT. To limit abuse the
// proxy only allows the endpoints Lucid uses, GET everywhere except tx submit
// and evaluate. It is a public Preprod relay, so it spends free testnet quota
// at worst.
import { corsHeaders } from '../_shared/cors.ts';

const UPSTREAM = 'https://cardano-preprod.blockfrost.io/api/v0';

const GET_PREFIXES = [
  'addresses/',
  'accounts/',
  'assets/',
  'datums/',
  'epochs/latest/parameters',
  'scripts/',
  'txs/',
];
const POST_PATHS = ['tx/submit', 'utils/txs/evaluate', 'utils/txs/evaluate/utxos'];

function cors(req: Request): Record<string, string> {
  return {
    ...corsHeaders(req),
    'Access-Control-Allow-Headers': 'project_id, lucid, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });

  const key = Deno.env.get('BLOCKFROST_PREPROD_KEY') ?? '';
  if (!key.startsWith('preprod')) {
    return new Response(JSON.stringify({ error: 'Blockfrost Preprod key not configured' }), {
      status: 503,
      headers: { ...cors(req), 'Content-Type': 'application/json' },
    });
  }

  const url = new URL(req.url);
  // Path arrives as /blockfrost-proxy/<blockfrost path> (or with /functions/v1 in front).
  const match = url.pathname.match(/blockfrost-proxy\/(.*)$/);
  const path = match?.[1] ?? '';
  if (path.includes('..')) return new Response('Bad path', { status: 400, headers: cors(req) });

  const allowed =
    (req.method === 'GET' && GET_PREFIXES.some((p) => path.startsWith(p))) ||
    (req.method === 'POST' && POST_PATHS.includes(path));
  if (!allowed) return new Response('Not allowed', { status: 403, headers: cors(req) });

  const headers: Record<string, string> = { project_id: key };
  const contentType = req.headers.get('content-type');
  if (contentType) headers['Content-Type'] = contentType;

  const upstream = await fetch(`${UPSTREAM}/${path}${url.search}`, {
    method: req.method,
    headers,
    body: req.method === 'POST' ? await req.arrayBuffer() : undefined,
  });

  const respHeaders = new Headers(cors(req));
  const upstreamType = upstream.headers.get('content-type');
  if (upstreamType) respHeaders.set('Content-Type', upstreamType);
  return new Response(upstream.body, { status: upstream.status, headers: respHeaders });
});
