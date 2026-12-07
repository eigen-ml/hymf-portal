-- ==============================================================================
-- Yardım sohbeti: günlük kullanım sayacı
-- ==============================================================================
-- 20261108000000_toplanti_kimler_icin.sql'den sonra çalıştırın; tekrar çalıştırmak güvenlidir.
-- Sorular saklanmaz, yalnız kişi başı günlük soru sayısı tutulur. Günlük sınır burada (20).
-- Tablo RLS açık ve politikasız: kimse doğrudan okuyup yazamaz, yalnız aşağıdaki fonksiyon.

create table if not exists public.ai_kullanim (
  user_id uuid not null references auth.users(id) on delete cascade,
  gun date not null,
  sayi integer not null default 0,
  primary key (user_id, gun)
);
alter table public.ai_kullanim enable row level security;

-- Bir hak kullanır. Dönüş: bugün kullanılan sayı (1..20), hak bittiyse veya oturum yoksa -1.
create or replace function public.ai_hak_kullan()
returns integer as $$
declare
  kisi uuid := (select auth.uid());
  v integer;
begin
  if kisi is null then
    return -1;
  end if;
  insert into public.ai_kullanim as k (user_id, gun, sayi)
  values (kisi, (now() at time zone 'Europe/Istanbul')::date, 1)
  on conflict (user_id, gun) do update set sayi = k.sayi + 1 where k.sayi < 20
  returning sayi into v;
  return coalesce(v, -1);
end;
$$ language plpgsql security definer set search_path = '';

revoke all on function public.ai_hak_kullan() from public, anon;
grant execute on function public.ai_hak_kullan() to authenticated;

select 'Yardım sohbeti migration tamam' as sonuc;
