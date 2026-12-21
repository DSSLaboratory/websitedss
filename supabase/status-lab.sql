-- Status lab: siapa yang sedang ada di lab hari ini.
-- Sudah dipasang di proyek Supabase "lab-dss". Daftar email petugas tidak ditulis di sini; ubah lewat Table Editor.

create schema if not exists private;

-- Orang yang tampil di /status. slug = nama tanpa gelar, sama dengan nama file fotonya.
create table public.orang (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  jenis text not null check (jenis in ('dosen', 'aslab')),
  tampil boolean not null default true -- false = tidak pernah tampil ke publik
);

-- Email yang boleh mengisi status. Hapus barisnya untuk mencabut akses.
create table public.petugas (
  email text primary key check (email = lower(email)),
  nama text not null
);

create table public.status_lab (
  slug text primary key references public.orang on delete cascade,
  ada boolean not null,
  diperbarui timestamptz not null default now(),
  diisi_oleh text
);

create function private.hari_ini(t timestamptz) returns boolean
language sql stable set search_path = '' as
$$ select (t at time zone 'Asia/Jakarta')::date = (now() at time zone 'Asia/Jakarta')::date $$;

create function private.petugas() returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce((auth.jwt() -> 'app_metadata' -> 'providers') ? 'google', false)
      and exists (select 1 from public.petugas where email = lower(auth.jwt() ->> 'email')) $$;

-- Waktu dan pengisinya ditentukan server, tidak bisa dipalsukan dari browser.
create function private.cap_status() returns trigger
language plpgsql set search_path = '' as
$$ begin
  new.diperbarui := now();
  new.diisi_oleh := lower(auth.jwt() ->> 'email');
  return new;
end $$;
create trigger cap before insert or update on public.status_lab for each row execute function private.cap_status();

alter table public.orang enable row level security;
alter table public.petugas enable row level security;
alter table public.status_lab enable row level security;

revoke all on public.orang, public.petugas, public.status_lab from anon, authenticated;
grant usage on schema private to anon, authenticated;
revoke all on all functions in schema private from public;
grant execute on function private.hari_ini(timestamptz), private.petugas() to anon, authenticated;
grant select on public.orang to anon, authenticated;
grant select (slug, ada, diperbarui) on public.status_lab to anon;
grant select, insert, update on public.status_lab to authenticated;
grant select on public.petugas to authenticated;

create policy "publik melihat yang tampil" on public.orang for select to anon using (tampil);
create policy "petugas melihat semua orang" on public.orang for select to authenticated using (tampil or (select private.petugas()));
-- Status kemarin tidak ikut terbaca, jadi semuanya kosong lagi tiap tengah malam WIB.
create policy "publik melihat status hari ini" on public.status_lab for select to anon
  using (private.hari_ini(diperbarui) and exists (select 1 from public.orang o where o.slug = status_lab.slug and o.tampil));
create policy "petugas melihat status" on public.status_lab for select to authenticated using ((select private.petugas()));
create policy "petugas mengisi status" on public.status_lab for insert to authenticated with check ((select private.petugas()));
create policy "petugas mengubah status" on public.status_lab for update to authenticated using ((select private.petugas())) with check ((select private.petugas()));
create policy "petugas melihat dirinya" on public.petugas for select to authenticated using (email = lower((select auth.jwt() ->> 'email')));
