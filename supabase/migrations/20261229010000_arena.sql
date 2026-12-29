-- The arena: who is playing right now, and the bricks everybody has laid.
--
-- Every 500 attacks a contract survives on somebody's device is one brick, and people who have connected
-- GitHub on their profile get their name on theirs. The device does the counting, so this can't prove the
-- attacks were made. It only makes sure that nobody can play as somebody else, or lay bricks faster than
-- a computer could. Bricks are for bragging, and never decide who wins a round.
create table if not exists public.arena_bricks (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The contract's fingerprint, from scripts/round2/judge.mjs.
  contract text not null check (contract ~ '^[0-9a-f]{12}$'),
  bricks bigint not null default 0 check (bricks >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, contract)
);
create index if not exists arena_bricks_contract on public.arena_bricks (contract, bricks desc);

-- One row for each open arena. It's only about the last few seconds, so it doesn't need keeping safe.
create unlogged table if not exists public.arena_players (
  device uuid primary key,
  -- Only for people who have connected GitHub.
  user_id uuid references auth.users (id) on delete cascade,
  contract text not null,
  -- How much of the round they have seen, so that everyone hears about a new fight at once.
  seen integer not null default 0,
  at timestamptz not null default now()
);
create index if not exists arena_players_at on public.arena_players (at);

-- Nobody reads or writes these directly. The function below does it for them.
alter table public.arena_bricks enable row level security;
alter table public.arena_players enable row level security;
revoke all on public.arena_bricks, public.arena_players from public, anon, authenticated;

-- An open arena calls this every few seconds: "I'm here, and I've laid this many more". It answers with
--   { mine, total, top: [{ login, bricks }], here, players: [{ login, bricks }], seen }
-- The name comes from the GitHub account they connected (20261227200000_github_login.sql), so there is
-- nothing to type and nobody else's to pick.
create or replace function public.arena_here(p_contract text, p_device uuid, p_bricks integer default 0, p_seen integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  most integer;
  had bigint;
begin
  if p_contract is null or p_contract !~ '^[0-9a-f]{12}$' or p_device is null or coalesce(p_bricks, -1) < 0 or coalesce(p_seen, -1) < 0 then
    raise exception 'That does not look right' using errcode = '22023';
  end if;
  if me is not null and not exists (select 1 from public.profiles where user_id = me and github_login is not null) then
    me := null;
  end if;

  if me is not null then
    -- One at a time for each person, so asking twice at once gains nothing.
    perform pg_advisory_xact_lock(hashtextextended('arena ' || me::text, 0));
    if p_bricks > 0 and (exists (select 1 from public.arena_bricks where user_id = me and contract = p_contract)
                         or (select count(*) from public.arena_bricks where user_id = me) < 200) then
      -- 12 bricks a second is 6,000 attacks, more than most computers manage. The clock is shared by
      -- everything they do in the arena, and time away adds no more than two minutes' worth.
      select floor(least(120, greatest(0, extract(epoch from now() - coalesce(max(updated_at), now() - interval '1 minute')))) * 12)
        into most from public.arena_bricks where user_id = me;
      insert into public.arena_bricks as a (user_id, contract, bricks, updated_at)
        values (me, p_contract, least(p_bricks, most), now())
        on conflict (user_id, contract) do update set bricks = a.bricks + excluded.bricks, updated_at = now();
    end if;
    select bricks into had from public.arena_bricks where user_id = me and contract = p_contract;
  end if;

  -- Somebody could pretend to be a lot of nameless visitors, so there's a limit to how many fit.
  delete from public.arena_players where at < now() - interval '1 minute';
  if me is not null or exists (select 1 from public.arena_players where device = p_device) or (select count(*) from public.arena_players) < 2000 then
    insert into public.arena_players as p (device, user_id, contract, seen, at)
      values (p_device, me, p_contract, least(p_seen, 100000), now())
      on conflict (device) do update set user_id = excluded.user_id, contract = excluded.contract, seen = excluded.seen, at = now();
  end if;

  return (
    with laid as (
      select b.user_id, p.github_login as login, b.bricks from public.arena_bricks b join public.profiles p on p.user_id = b.user_id
       where b.contract = p_contract and b.bricks > 0 and p.github_login is not null
    ), now_here as (
      select * from public.arena_players where at > now() - interval '15 seconds'
    ), named as (
      select p.github_login as login, coalesce(l.bricks, 0) as bricks, max(h.at) as at
        from now_here h join public.profiles p on p.user_id = h.user_id left join laid l on l.user_id = h.user_id
       where p.github_login is not null group by 1, 2 order by 3 desc, 1 limit 24
    )
    select jsonb_build_object(
      'mine', case when me is null then null else coalesce(had, 0) end,
      'total', coalesce((select sum(bricks) from laid), 0),
      'top', coalesce((select jsonb_agg(jsonb_build_object('login', login, 'bricks', bricks) order by bricks desc, login) from (select * from laid order by bricks desc, login limit 5) t), '[]'::jsonb),
      -- Somebody with two tabs open is still one player.
      'here', (select count(distinct coalesce(user_id, device)) from now_here),
      'players', coalesce((select jsonb_agg(jsonb_build_object('login', login, 'bricks', bricks) order by login) from named), '[]'::jsonb),
      -- Whoever has seen a new fight is already on the next contract, so this looks at everybody.
      'seen', coalesce((select max(seen) from now_here), 0))
  );
end;
$$;
revoke execute on function public.arena_here(text, uuid, integer, integer) from public;
grant execute on function public.arena_here(text, uuid, integer, integer) to anon, authenticated;
