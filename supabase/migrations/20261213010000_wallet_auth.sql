-- Wallet sign-in with server-verified CIP-30 signData (see supabase/functions/wallet-auth).

-- ---------------------------------------------------------------------------
-- One-time sign-in challenges. Only the wallet-auth function (service role)
-- touches this table: RLS on, no policies, no grants to client roles.
-- ---------------------------------------------------------------------------
create table if not exists public.wallet_auth_nonces (
  nonce       text primary key,
  message     text not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists idx_wallet_auth_nonces_expires_at on public.wallet_auth_nonces(expires_at);
alter table public.wallet_auth_nonces enable row level security;
revoke all on public.wallet_auth_nonces from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Verified wallet identity on profiles.
-- wallet_identity is the account's stake address (or the address itself when
-- it has no stake key). It is the login key, so only the service role may set
-- or change it. cardano_address stays user-editable: it is just where the
-- user wants to be paid.
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists wallet_identity text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_wallet_identity_unique') then
    alter table public.profiles add constraint profiles_wallet_identity_unique unique (wallet_identity);
  end if;
end $$;

create or replace function public.protect_wallet_identity()
returns trigger language plpgsql set search_path = public as $$
begin
  if (tg_op = 'INSERT' and new.wallet_identity is not null)
     or (tg_op = 'UPDATE' and new.wallet_identity is distinct from old.wallet_identity) then
    if coalesce(auth.role(), '') <> 'service_role'
       and current_user not in ('postgres', 'supabase_admin') then
      raise exception 'wallet_identity can only be set by wallet sign-in'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_wallet_identity on public.profiles;
create trigger protect_wallet_identity before insert or update on public.profiles
  for each row execute function public.protect_wallet_identity();
