-- CVs move out of the public profile. profiles is readable by everyone, so a CV
-- saved there would be too. This table is readable and writable by its owner only.
create table public.profile_cvs (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  cv_file_url  text,
  cv_file_name text,
  cv_content   jsonb
);
alter table public.profile_cvs enable row level security;
create policy "Owner only" on public.profile_cvs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.profile_cvs from anon, authenticated;
grant select, insert, update, delete on public.profile_cvs to authenticated;

insert into public.profile_cvs (user_id, cv_file_url, cv_file_name, cv_content)
  select user_id, cv_file_url, cv_file_name, cv_content from public.profiles
  where cv_file_url is not null or cv_file_name is not null or cv_content is not null;
