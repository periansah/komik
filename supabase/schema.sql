create table if not exists public.koleksi (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);

-- Setiap pengguna hanya bisa mengakses barisnya sendiri
alter table public.koleksi enable row level security;
grant select, insert, update on public.koleksi to authenticated;

drop policy if exists "baca sendiri" on public.koleksi;
create policy "baca sendiri" on public.koleksi for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "tambah sendiri" on public.koleksi;
create policy "tambah sendiri" on public.koleksi for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "ubah sendiri" on public.koleksi;
create policy "ubah sendiri" on public.koleksi for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
