-- Alamat spreadsheet CRM Alifatimah (data tamu semua klien). Aman dijalankan berulang.
create table if not exists public.pengaturan (kunci text primary key, nilai text not null);
alter table public.pengaturan enable row level security;
grant select, insert, update, delete on public.pengaturan to service_role;
notify pgrst, 'reload schema';
