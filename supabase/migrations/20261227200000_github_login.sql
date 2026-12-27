-- The GitHub account someone has connected, so a challenge's winner can be matched to a profile.
-- Only the function below can set it, from what GitHub itself told Supabase. Otherwise anyone
-- could claim to be somebody else and collect their winnings.
alter table public.profiles add column if not exists github_login text;
create unique index if not exists profiles_github_login_unique on public.profiles (lower(github_login));

create or replace function public.protect_github_login()
returns trigger language plpgsql set search_path = public as $$
begin
  if (tg_op = 'INSERT' and new.github_login is not null)
     or (tg_op = 'UPDATE' and new.github_login is distinct from old.github_login) then
    if coalesce(auth.role(), '') <> 'service_role'
       and current_user not in ('postgres', 'supabase_admin') then
      raise exception 'github_login can only be set by connecting GitHub' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.protect_github_login() from public, anon, authenticated;

drop trigger if exists protect_github_login on public.profiles;
create trigger protect_github_login before insert or update on public.profiles
  for each row execute function public.protect_github_login();

-- Copies the caller's own connected GitHub name onto their own profile, or clears it if they have
-- disconnected. A name moves with the account: whoever GitHub says has it now, has it.
create or replace function public.sync_github_login()
returns text language plpgsql security definer set search_path = '' as $$
declare
  login text;
begin
  if auth.uid() is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  select i.identity_data ->> 'user_name' into login
    from auth.identities i
   where i.user_id = auth.uid() and i.provider = 'github'
   order by i.last_sign_in_at desc nulls last limit 1;
  update public.profiles set github_login = null
   where login is not null and lower(github_login) = lower(login) and user_id <> auth.uid();
  update public.profiles set github_login = login
   where user_id = auth.uid() and github_login is distinct from login;
  return login;
end;
$$;
revoke execute on function public.sync_github_login() from public, anon;
grant execute on function public.sync_github_login() to authenticated;
