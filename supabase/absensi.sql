-- Jalankan sekali di Supabase (setelah schema.sql): absensi tamu di hari H.
create table if not exists public.hadir (
  slug text not null references public.undangan(slug) on delete cascade,
  name_key text not null,
  name text not null check (char_length(name) <= 60),
  count int not null default 1 check (count between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (slug, name_key)
);
alter table public.hadir enable row level security;
grant select, insert, update, delete on public.hadir to service_role;
notify pgrst, 'reload schema';
