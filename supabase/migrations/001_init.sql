-- GDG Marseille Pass Digital — Migration initiale (Supabase / Postgres)

create extension if not exists "pgcrypto";

create table if not exists statuses (
  id serial primary key,
  name text unique not null,
  label text not null,
  color_hex text not null
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  first_name text not null,
  last_name text not null,
  linkedin_url text,
  status_id int not null references statuses(id),
  bevy_verified boolean not null default false,
  rgpd_consent boolean not null default false,
  rgpd_consent_at timestamptz,
  valid_until date not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists scans (
  id bigserial primary key,
  member_id uuid not null references members(id) on delete cascade,
  event_name text not null,
  scanned_at timestamptz not null default now(),
  scanned_by uuid
);

create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists xp_events (
  id bigserial primary key,
  member_id uuid not null references members(id) on delete cascade,
  amount int not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_scans_member on scans(member_id);
create index if not exists idx_members_email on members(email);

insert into statuses (name, label, color_hex) values
  ('member', 'Membre', '#4285F4'),
  ('speaker', 'Speaker', '#34A853'),
  ('organizer', 'Organizer', '#0B0B0F'),
  ('partner', 'Partner', '#37474F'),
  ('alumni', 'Alumni', '#FFB300')
on conflict (name) do nothing;

-- Row Level Security
alter table members enable row level security;
alter table scans enable row level security;
alter table admins enable row level security;
alter table xp_events enable row level security;

-- Lecture publique d'un membre uniquement si consentement RGPD ET non révoqué
create policy "public_can_read_consenting_members"
  on members for select
  using (rgpd_consent = true and revoked_at is null);

-- Seuls les admins peuvent lire/modifier les scans, admins, xp
create policy "admins_full_scans"
  on scans for all
  using (auth.jwt() ->> 'email' in (select email from admins))
  with check (auth.jwt() ->> 'email' in (select email from admins));

create policy "admins_full_xp"
  on xp_events for all
  using (auth.jwt() ->> 'email' in (select email from admins))
  with check (auth.jwt() ->> 'email' in (select email from admins));

create policy "admins_full_members"
  on members for all
  using (auth.jwt() ->> 'email' in (select email from admins))
  with check (auth.jwt() ->> 'email' in (select email from admins));
