-- Jalankan sekali di Supabase (setelah schema.sql): kode akses klien.
create table if not exists public.kode (
  code text primary key,
  client text not null default '' check (char_length(client) <= 60),
  slug text references public.undangan(slug) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.kode enable row level security;
grant select, insert, update, delete on public.kode to service_role;
notify pgrst, 'reload schema';
