-- 1 SHAF. Jalankan sekali di Supabase: SQL Editor > New query > Run.
create table if not exists public.shaf_peserta (
  code text primary key,
  key_hash text not null,
  status text not null default 'baru' check (status in ('baru','terverifikasi','pranikah','siap','proses','selesai')),
  data jsonb not null,
  created_at timestamptz not null default now()
);
-- RLS aktif tanpa policy: hanya server (kunci rahasia) yang bisa membaca dan menulis.
alter table public.shaf_peserta enable row level security;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.shaf_peserta to service_role;
notify pgrst, 'reload schema';
