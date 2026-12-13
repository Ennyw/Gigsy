-- Gigsy: consolidated schema for a FRESH Supabase project.
--
-- Rebuilt from the scattered SQL in src/supabase/ and sql/, and corrected to
-- match what the app code actually reads and writes (src/supabase/*.ts and the
-- Post*Page forms). The old SQL for grants and hackathons did not match the
-- code, so the live database had drifted from the repo.
--
-- If you RESTORE the old project or load its backup, you do not need this
-- file: the backup already contains the real schema.
--
-- Run once in the SQL editor of a new project (or with `supabase db push`).
-- Deliberately NOT included: the exec_sql / add_column_if_not_exists /
-- get_column_info helper functions. The app calls them at start-up, but only
-- to create tables that this file already creates; without them it just logs a
-- warning. exec_sql in particular lets anyone with the anon key run any SQL.

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared trigger function
-- ---------------------------------------------------------------------------
create or replace function public.update_modified_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null unique references auth.users(id) on delete cascade,
  username        text not null unique,
  full_name       text,
  avatar_url      text,
  banner_url      text,
  bio             text,
  skills          text[] default '{}',
  website         text,
  social_links    jsonb default '{}'::jsonb,
  cardano_wallet  text,
  cardano_address text,
  cv_file_url     text,
  cv_file_name    text,
  cv_content      jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint profiles_cardano_address_unique unique (cardano_address)
);
create index if not exists idx_profiles_user_id         on public.profiles(user_id);
create index if not exists idx_profiles_username        on public.profiles(username);
create index if not exists idx_profiles_cardano_address on public.profiles(cardano_address);
create index if not exists idx_profiles_cv_content      on public.profiles using gin (cv_content);

alter table public.profiles enable row level security;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile" on public.profiles for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = user_id);

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at before update on public.profiles
  for each row execute function public.update_modified_column();

-- Auto-create a profile row when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'user_' || substr(new.id::text, 1, 8)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Bounties
-- ---------------------------------------------------------------------------
create table if not exists public.bounties (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  title              text not null,
  company            text not null,
  logo               text,
  description        text not null,
  requirements       text,
  responsibilities   text,
  location           text,
  category           text not null,
  type               text not null,
  payment            text,
  payment_amount     numeric,
  deadline           date,
  skills             text[],
  application_url    text,
  status             text default 'open' check (status in ('open', 'closed', 'draft')),
  contact_email      text not null,
  website            text,
  featured           boolean default false,
  contract_tx_hash   text,
  contract_amount    numeric,
  contract_address   text,
  is_contract_backed boolean default false,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);
create index if not exists idx_bounties_user_id         on public.bounties(user_id);
create index if not exists idx_bounties_status          on public.bounties(status);
create index if not exists idx_bounties_category        on public.bounties(category);
create index if not exists idx_bounties_featured        on public.bounties(featured);
create index if not exists idx_bounties_contract_backed on public.bounties(is_contract_backed);
create index if not exists idx_bounties_created_at      on public.bounties(created_at);

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  title         text not null,
  company       text not null,
  logo          text,
  description   text not null,
  location      text,
  category      text not null,
  type          text not null,
  payment       text,
  deadline      text,
  skills        text[] default '{}',
  status        text not null default 'active',
  contact_email text not null,
  website       text,
  featured      boolean default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists idx_projects_user_id  on public.projects(user_id);
create index if not exists idx_projects_status   on public.projects(status);
create index if not exists idx_projects_category on public.projects(category);

-- ---------------------------------------------------------------------------
-- Grants (columns match the Grant type in src/supabase/content.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.grants (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  title            text not null,
  organization     text not null,
  logo             text,
  description      text not null,
  category         text,
  funding_amount   text,
  deadline         text,
  application_type text,
  tags             text[] default '{}',
  website          text,
  featured         boolean not null default false,
  status           text not null default 'open',
  contact_email    text not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists idx_grants_user_id  on public.grants(user_id);
create index if not exists idx_grants_status   on public.grants(status);
create index if not exists idx_grants_featured on public.grants(featured);

-- ---------------------------------------------------------------------------
-- Hackathons (columns match the Hackathon type in src/supabase/content.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.hackathons (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid not null references auth.users(id) on delete cascade,
  title                 text not null,
  organizer             text,
  logo                  text,
  cover_image           text,
  description           text not null,
  start_date            timestamptz,
  end_date              timestamptz,
  location              text,
  format                text,
  prize                 text,
  tracks                text[] default '{}',
  registration_url      text,
  registration_deadline timestamptz,
  participants          integer default 0,
  featured              boolean not null default false,
  status                text not null default 'upcoming',
  contact_email         text not null,
  website               text,
  video_url             text,
  livestream_url        text,
  has_video             boolean default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index if not exists idx_hackathons_user_id  on public.hackathons(user_id);
create index if not exists idx_hackathons_status   on public.hackathons(status);
create index if not exists idx_hackathons_featured on public.hackathons(featured);

-- ---------------------------------------------------------------------------
-- RLS + updated_at triggers for the four content tables
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['bounties', 'projects', 'grants', 'hackathons'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "Enable read access for all users" on public.%I', t);
    execute format('create policy "Enable read access for all users" on public.%I for select using (true)', t);

    execute format('drop policy if exists "Enable insert for authenticated users only" on public.%I', t);
    execute format('create policy "Enable insert for authenticated users only" on public.%I for insert with check (auth.uid() = user_id)', t);

    execute format('drop policy if exists "Enable update for users based on user_id" on public.%I', t);
    execute format('create policy "Enable update for users based on user_id" on public.%I for update using (auth.uid() = user_id)', t);

    execute format('drop policy if exists "Enable delete for users based on user_id" on public.%I', t);
    execute format('create policy "Enable delete for users based on user_id" on public.%I for delete using (auth.uid() = user_id)', t);

    execute format('drop trigger if exists update_%s_updated_at on public.%I', t, t);
    execute format('create trigger update_%s_updated_at before update on public.%I for each row execute function public.update_modified_column()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage buckets (files are stored under "<user_id>/...")
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('profile-images', 'profile-images', true),
  ('banner-images',  'banner-images',  true),
  ('cv-files',       'cv-files',       true)
on conflict (id) do nothing;

do $$
declare b text;
begin
  foreach b in array array['profile-images', 'banner-images', 'cv-files'] loop
    execute format('drop policy if exists "%s: owner insert" on storage.objects', b);
    execute format('create policy "%s: owner insert" on storage.objects for insert to authenticated with check (bucket_id = %L and auth.uid()::text = (storage.foldername(name))[1])', b, b);
    execute format('drop policy if exists "%s: owner update" on storage.objects', b);
    execute format('create policy "%s: owner update" on storage.objects for update to authenticated using (bucket_id = %L and auth.uid()::text = (storage.foldername(name))[1])', b, b);
    execute format('drop policy if exists "%s: owner delete" on storage.objects', b);
    execute format('create policy "%s: owner delete" on storage.objects for delete to authenticated using (bucket_id = %L and auth.uid()::text = (storage.foldername(name))[1])', b, b);
  end loop;
end $$;

-- Images are public; CVs are readable only by their owner.
drop policy if exists "public images: read" on storage.objects;
create policy "public images: read" on storage.objects for select
  using (bucket_id in ('profile-images', 'banner-images'));
drop policy if exists "cv-files: owner read" on storage.objects;
create policy "cv-files: owner read" on storage.objects for select to authenticated
  using (bucket_id = 'cv-files' and auth.uid()::text = (storage.foldername(name))[1]);
