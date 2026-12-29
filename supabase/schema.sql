-- Jalankan sekali di Supabase: SQL Editor > New query > Run.
create table if not exists public.undangan (
  slug text primary key,
  key_hash text not null,
  design jsonb not null,
  details jsonb not null default '{}',
  invitees jsonb not null default '[]',
  sheet text not null default '',
  song text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.tamu (
  id bigint generated always as identity primary key,
  slug text not null references public.undangan(slug) on delete cascade,
  name text not null check (char_length(name) <= 60),
  attendance text not null check (attendance in ('hadir','ragu','tidak')),
  count int not null default 1 check (count between 0 and 10),
  message text not null default '' check (char_length(message) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists tamu_slug_idx on public.tamu (slug, created_at desc);
-- RLS aktif tanpa policy: hanya server (kunci rahasia) yang bisa membaca dan menulis.
alter table public.undangan enable row level security;
alter table public.tamu enable row level security;
-- Izin untuk server (proyek Supabase baru tidak selalu memberikannya otomatis).
grant usage on schema public to service_role;
grant select, insert, update, delete on public.undangan, public.tamu to service_role;
