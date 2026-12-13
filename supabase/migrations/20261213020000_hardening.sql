-- Hardening found by scripts/e2e-live.mjs and the Supabase security advisor.

-- 1. CVs are private. A public bucket serves every object by URL regardless of
--    the read policies, so turn public access off. The app uses signed URLs.
update storage.buckets set public = false where id = 'cv-files';

-- 2. Featuring is not self-serve: only the service role (admin tooling) may set
--    featured = true on posts. Users can still create and edit their own posts.
create or replace function public.protect_featured()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.featured is true
     and (tg_op = 'INSERT' or old.featured is distinct from true)
     and coalesce(auth.role(), '') <> 'service_role'
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Only admins can feature posts' using errcode = '42501';
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['bounties', 'projects', 'grants', 'hackathons'] loop
    execute format('drop trigger if exists protect_featured on public.%I', t);
    execute format('create trigger protect_featured before insert or update on public.%I for each row execute function public.protect_featured()', t);
  end loop;
end $$;

-- 3. Security advisor: trigger functions should not be callable through the API,
--    and update_modified_column needs a fixed search_path.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_wallet_identity() from public, anon, authenticated;
revoke execute on function public.protect_featured() from public, anon, authenticated;
alter function public.update_modified_column() set search_path = public;
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;
