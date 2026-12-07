-- ==============================================================================
-- Toplantı: kimler için (Herkes / Lisansüstü)
-- ==============================================================================
-- 20261107010000_hoca_linki.sql'den sonra çalıştırın; tekrar çalıştırmak güvenlidir.
-- Lisansüstü toplantıyı kadrosu lisans olan üye göremez. Süzme veritabanında yapılır:
-- Toplantılar sayfası, Pano, Takvim ve .ics aynı sorgudan geçtiği için hepsi bunu izler.
-- Mevcut tüm toplantılar Lisansüstü olur (sütunun varsayılanı). Yeni toplantıda da varsayılan Lisansüstü.

alter table public.meetings
  add column if not exists kimler_icin text not null default 'lisansustu'
  check (kimler_icin in ('herkes', 'lisansustu'));

create or replace function public.is_lisans()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_approved and is_active and kadro = 'lisans'
  )
$$ language sql stable security definer set search_path = '';

drop policy if exists "Toplantıları herkes görebilir" on public.meetings;
drop policy if exists "toplanti_gor" on public.meetings;
create policy "toplanti_gor" on public.meetings for select to authenticated
  using (kimler_icin = 'herkes' or creator_id = (select auth.uid()) or not public.is_lisans());

-- Takvim aboneliği (.ics akışı): anahtarın sahibi lisanssa Lisansüstü toplantılar çıkmaz.
-- Gövde 20261013000000_takvim_senkron.sql'deki güncel tanımdır; yalnız toplantı süzgeci eklendi.
create or replace function public.takvim_akisi(p_token text)
returns jsonb as $$
declare
  kisi uuid;
  kisi_lisans boolean;
  baslangic timestamptz := now() - interval '90 days';
  bitis timestamptz := now() + interval '366 days';
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{32,128}$' then
    return null;
  end if;

  select t.user_id, (p.kadro = 'lisans') into kisi, kisi_lisans
  from public.calendar_feed_tokens t
  join public.profiles p on p.id = t.user_id
  where t.token = p_token and p.is_approved and p.is_active;

  if kisi is null then
    return null;
  end if;

  return jsonb_build_object(
    'toplantilar', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id, 'title', m.title, 'meeting_date', m.meeting_date, 'notes', m.notes,
        'presentation_url', m.presentation_url, 'ends_at', m.ends_at, 'location', m.location,
        'updated_at', m.updated_at, 'sequence', m.sequence
      ) order by m.meeting_date)
      from public.meetings m
      where m.meeting_date between baslangic and bitis
        and (not kisi_lisans or m.kimler_icin = 'herkes' or m.creator_id = kisi)
    ), '[]'::jsonb),
    'etkinlikler', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'title', e.title, 'starts_at', e.starts_at, 'ends_at', e.ends_at,
        'all_day', e.all_day, 'location', e.location, 'notes', e.notes
      ) order by e.starts_at)
      from public.calendar_events e
      where e.starts_at between baslangic and bitis
    ), '[]'::jsonb),
    'gorevler', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'title', g.title, 'description', g.description, 'due_date', g.due_date,
        'status', g.status, 'assignee', a.full_name, 'assigned_by', v.full_name,
        'benim', g.assignee_id = kisi
      ) order by g.due_date)
      from public.group_tasks g
      join public.profiles a on a.id = g.assignee_id
      join public.profiles v on v.id = g.assigned_by
      where g.due_date is not null
        and g.due_date between baslangic::date and bitis::date
        and (g.assignee_id = kisi or g.assigned_by = kisi)
    ), '[]'::jsonb)
  );
end
$$ language plpgsql stable security definer set search_path = '';

revoke all on function public.takvim_akisi(text) from public;
grant execute on function public.takvim_akisi(text) to anon, authenticated;

select 'Toplantı kimler için migration tamam' as sonuc;
