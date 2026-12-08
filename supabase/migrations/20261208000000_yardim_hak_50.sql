-- Yardım sohbetinde günlük soru hakkı 20'den 50'ye (8 Ara 2026).
-- 20261109000000_yardim_sohbeti.sql'den sonra çalıştırın; tekrar çalıştırmak güvenlidir.
-- Dönüş: bugün kullanılan sayı (1..50), hak bittiyse veya oturum yoksa -1.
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
  on conflict (user_id, gun) do update set sayi = k.sayi + 1 where k.sayi < 50
  returning sayi into v;
  return coalesce(v, -1);
end;
$$ language plpgsql security definer set search_path = '';

revoke all on function public.ai_hak_kullan() from public, anon;
grant execute on function public.ai_hak_kullan() to authenticated;
