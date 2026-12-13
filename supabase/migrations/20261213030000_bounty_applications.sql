-- Applying for bounties on Gigsy instead of by email.
--
-- One application per person per bounty. The applicant writes a pitch and an
-- optional link. The poster sees the applications for their own bounties and
-- moves them through: applied -> shortlisted -> awarded, or declined. The
-- applicant can edit while it is open, or withdraw.
--
-- The winner is paid at the payout address on their profile (profiles.
-- cardano_address), which they set themselves, so nothing here stores one.

create table if not exists public.bounty_applications (
  id           uuid primary key default gen_random_uuid(),
  bounty_id    uuid not null references public.bounties(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  pitch        text not null check (char_length(btrim(pitch)) between 20 and 4000),
  work_url     text check (work_url is null or work_url ~* '^https?://[^\s]+$'),
  status       text not null default 'applied'
               check (status in ('applied', 'shortlisted', 'declined', 'withdrawn', 'awarded')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint bounty_applications_once unique (bounty_id, applicant_id)
);
create index if not exists idx_bounty_applications_bounty    on public.bounty_applications(bounty_id);
create index if not exists idx_bounty_applications_applicant on public.bounty_applications(applicant_id);

drop trigger if exists update_bounty_applications_updated_at on public.bounty_applications;
create trigger update_bounty_applications_updated_at before update on public.bounty_applications
  for each row execute function public.update_modified_column();

alter table public.bounty_applications enable row level security;

-- Who posted a bounty. security definer so policies can ask without
-- recursing through the bounties policies; it reveals nothing that is not
-- already public (bounties are readable by everyone).
create or replace function public.bounty_owner(b uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select user_id from public.bounties where id = b
$$;
revoke execute on function public.bounty_owner(uuid) from public, anon;
grant execute on function public.bounty_owner(uuid) to authenticated;

drop policy if exists "applications: applicant or poster can read" on public.bounty_applications;
create policy "applications: applicant or poster can read" on public.bounty_applications
  for select to authenticated
  using (applicant_id = auth.uid() or public.bounty_owner(bounty_id) = auth.uid());

-- Apply only to open bounties, never your own, and always as 'applied'.
drop policy if exists "applications: apply to open bounties" on public.bounty_applications;
create policy "applications: apply to open bounties" on public.bounty_applications
  for insert to authenticated
  with check (
    applicant_id = auth.uid()
    and status = 'applied'
    and exists (
      select 1 from public.bounties b
      where b.id = bounty_id and b.status = 'open' and b.user_id <> auth.uid()
    )
  );

drop policy if exists "applications: applicant or poster can update" on public.bounty_applications;
create policy "applications: applicant or poster can update" on public.bounty_applications
  for update to authenticated
  using (applicant_id = auth.uid() or public.bounty_owner(bounty_id) = auth.uid());
-- No delete policy: applicants withdraw instead, so the poster keeps a record.

-- What each side may change. Policies cannot compare old and new rows, so a
-- trigger does it.
create or replace function public.guard_bounty_application()
returns trigger language plpgsql set search_path = public as $$
declare
  me uuid := auth.uid();
begin
  if coalesce(auth.role(), '') = 'service_role' or current_user in ('postgres', 'supabase_admin') then
    return new;
  end if;
  if new.bounty_id is distinct from old.bounty_id or new.applicant_id is distinct from old.applicant_id
     or new.created_at is distinct from old.created_at then
    raise exception 'An application cannot be moved to another bounty or person' using errcode = '42501';
  end if;

  if me = old.applicant_id then
    if old.status not in ('applied', 'shortlisted') then
      raise exception 'This application is closed' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and new.status <> 'withdrawn' then
      raise exception 'Applicants can only withdraw' using errcode = '42501';
    end if;
    return new;
  end if;

  if me = public.bounty_owner(old.bounty_id) then
    if new.pitch is distinct from old.pitch or new.work_url is distinct from old.work_url then
      raise exception 'Only the applicant can edit an application' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and (
         old.status in ('withdrawn', 'awarded')
         or new.status not in ('applied', 'shortlisted', 'declined', 'awarded')) then
      raise exception 'That status change is not allowed' using errcode = '42501';
    end if;
    return new;
  end if;

  raise exception 'Not allowed' using errcode = '42501';
end;
$$;
revoke execute on function public.guard_bounty_application() from public, anon, authenticated;

drop trigger if exists guard_bounty_application on public.bounty_applications;
create trigger guard_bounty_application before update on public.bounty_applications
  for each row execute function public.guard_bounty_application();

-- How many people applied, for the public bounty page. Counts only.
create or replace function public.bounty_application_count(b uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.bounty_applications where bounty_id = b and status <> 'withdrawn'
$$;
revoke execute on function public.bounty_application_count(uuid) from public;
grant execute on function public.bounty_application_count(uuid) to anon, authenticated;

-- Applying happens on Gigsy now, so a contact email is optional.
alter table public.bounties alter column contact_email drop not null;
