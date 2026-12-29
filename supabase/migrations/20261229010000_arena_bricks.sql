-- The arena's bricks. Every 500 attacks a contract survives on somebody's device is one brick, and
-- people who have connected GitHub on their profile get their name on theirs.
--
-- The device does the counting, so this can't prove the attacks were made. It only makes sure that
-- nobody can lay bricks as somebody else, or faster than a computer could. Bricks are for bragging,
-- and never decide who wins a round.
create table if not exists public.arena_bricks (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The contract's fingerprint, from scripts/round2/judge.mjs.
  contract text not null check (contract ~ '^[0-9a-f]{12}$'),
  bricks bigint not null default 0 check (bricks >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, contract)
);
create index if not exists arena_bricks_contract on public.arena_bricks (contract, bricks desc);
-- Nobody reads or writes this directly. The two functions below do it for them.
alter table public.arena_bricks enable row level security;
revoke all on public.arena_bricks from public, anon, authenticated;

-- What has been built under one contract: { total, people, top: [{ login, bricks }] }.
create or replace function public.arena_tower(p_contract text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with named as (
    select p.github_login as login, b.bricks from public.arena_bricks b
      join public.profiles p on p.user_id = b.user_id
     where b.contract = p_contract and b.bricks > 0 and p.github_login is not null
  )
  select jsonb_build_object(
    'total', coalesce((select sum(bricks) from named), 0),
    'people', (select count(*) from named),
    'top', coalesce((select jsonb_agg(jsonb_build_object('login', t.login, 'bricks', t.bricks) order by t.bricks desc, t.login)
                       from (select * from named order by bricks desc, login limit 5) t), '[]'::jsonb));
$$;

-- Adds to the caller's own bricks. The name comes from the GitHub account they connected
-- (20261227200000_github_login.sql), so there is nothing to type and nobody else's to pick.
create or replace function public.arena_lay(p_contract text, p_bricks integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  mine public.arena_bricks;
  most integer;
begin
  if me is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where user_id = me and github_login is not null) then
    raise exception 'Connect GitHub on your profile first' using errcode = '42501';
  end if;
  if p_contract is null or p_contract !~ '^[0-9a-f]{12}$' or p_bricks is null or p_bricks < 0 then
    raise exception 'That does not look right' using errcode = '22023';
  end if;
  -- One at a time for each person, so asking twice at once gains nothing.
  perform pg_advisory_xact_lock(hashtextextended('arena ' || me::text, 0));
  select * into mine from public.arena_bricks where user_id = me and contract = p_contract;
  if not found and (select count(*) from public.arena_bricks where user_id = me) >= 200 then
    raise exception 'That is too many contracts' using errcode = '22023';
  end if;
  -- 12 bricks a second is 6,000 attacks, more than a fast computer manages. The clock is shared by
  -- everything they do in the arena, and time away adds no more than two minutes' worth.
  select least(120, greatest(0, extract(epoch from now() - coalesce(max(updated_at), now() - interval '1 minute')))) * 12 into most from public.arena_bricks where user_id = me;
  insert into public.arena_bricks as a (user_id, contract, bricks, updated_at)
    values (me, p_contract, least(p_bricks, most), now())
    on conflict (user_id, contract) do update set bricks = a.bricks + excluded.bricks, updated_at = now()
    returning * into mine;
  return public.arena_tower(p_contract) || jsonb_build_object('mine', mine.bricks);
end;
$$;
revoke execute on function public.arena_tower(text) from public;
revoke execute on function public.arena_lay(text, integer) from public, anon;
grant execute on function public.arena_tower(text) to anon, authenticated;
grant execute on function public.arena_lay(text, integer) to authenticated;
