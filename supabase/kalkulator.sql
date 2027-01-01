-- Daftar vendor Kalkulator Wedding. Jalankan sekali di Supabase > SQL Editor.
create table if not exists public.kalkulator (
  id int primary key,
  vendors jsonb not null,
  updated_at timestamptz not null default now()
);
-- Tanpa policy: hanya server (service role) yang bisa membaca dan menulis.
alter table public.kalkulator enable row level security;
