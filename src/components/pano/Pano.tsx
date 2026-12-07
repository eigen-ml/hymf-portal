import { cookies } from 'next/headers';
import { ExternalLink } from 'lucide-react';
import { AcilirBolum, DonenLogo, SayfaBasligi, buttonClass } from '@/components/ui';
import { bekliyorMu } from '@/components/gorevler/yardimci';
import { TAKVIM_KUTUSU_CEREZI, takvimBagliMi } from '@/lib/abonelik';
import { gorevleriGetir, takvimAboneligiGetir, takvimOgeleri } from '@/lib/data/takvim';
import { getDanismanPanosu } from '@/lib/data/workspaces';
import { createClient } from '@/lib/supabase/server';
import { isAdmin, isHoca } from '@/lib/yetki';
import { bugunISO } from '@/lib/zaman';
import type { Profile } from '@/types/database';
import { BuHafta } from './BuHafta';
import { CalismaAlanimBaglantisi, OgrencilerOzeti } from './CalismaOzeti';
import { GorevDagilimi, GorevlerimPaneli } from './GorevPanolari';
import { SonDuyurular, type PanoDuyurusu } from './SonDuyurular';
import { TakvimEkleKutusu } from './TakvimEkleKutusu';
import { YaklasanToplantilar, type PanoToplantisi } from './YaklasanToplantilar';
import { bugunMetni, ilkAd } from './yardimci';

const GUN = 86_400_000;
/** Pano'da "Bu hafta": bugünden başlayarak 7 gün. */
const HAFTA_GUN = 7;

/** Bir bölüm yüklenemese bile pano açılsın: hata yerine null döner, bölüm kendi mesajını gösterir. */
async function dene<T>(is: () => Promise<T>): Promise<T | null> {
  try {
    return await is();
  } catch {
    return null;
  }
}

async function sonDuyurular(): Promise<PanoDuyurusu[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from('announcements')
    .select('id, title, priority, created_at, author:profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(3);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as PanoDuyurusu[];
}

async function yaklasanToplantilar(bugun: string): Promise<PanoToplantisi[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from('meetings')
    .select('id, title, meeting_date, location, hoca_adi, creator:profiles(full_name)')
    .gte('meeting_date', new Date(`${bugun}T00:00:00+03:00`).toISOString())
    .order('meeting_date', { ascending: true })
    .limit(5);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as PanoToplantisi[];
}

/** Üyenin ana sayfası: önce yaklaşan toplantılar, sonra bu hafta ve son duyurular. */
export async function Pano({ ben }: { ben: Profile }) {
  const hocaMi = isHoca(ben);
  const yonetebilir = hocaMi || isAdmin(ben);
  const bugun = bugunISO();

  // İstanbul'da bugünün başlangıcı; böylece bugünkü tüm gün etkinlikleri de listeye girer.
  const baslangic = new Date(`${bugun}T00:00:00+03:00`);
  const bitis = new Date(baslangic.getTime() + HAFTA_GUN * GUN);

  const [toplantilar, gorevler, hafta, duyurular, ogrenciler, abonelik] = await Promise.all([
    dene(() => yaklasanToplantilar(bugun)),
    dene(() => gorevleriGetir()),
    dene(() => takvimOgeleri(ben, { baslangic: baslangic.toISOString(), bitis: bitis.toISOString() })),
    dene(() => sonDuyurular()),
    hocaMi
      ? dene(async () => {
          const sb = await createClient();
          const sonuc = await getDanismanPanosu(sb, ben.id);
          if (sonuc.error) throw new Error(sonuc.error);
          return sonuc.data;
        })
      : Promise.resolve(null),
    dene(() => takvimAboneligiGetir(ben.id)),
  ]);

  // Takvimini bağlamamış (veya adresi yalnız tarayıcıda açmış) kişiye en üstte hatırlatma.
  const kutuErtelendi = (await cookies()).get(TAKVIM_KUTUSU_CEREZI)?.value === 'gizli';
  const takvimKutusu = abonelik && !takvimBagliMi(abonelik.baglanti) && !kutuErtelendi ? abonelik : null;

  // Görevler artık "Diğer" altında; panoda yalnız bekleyen görevi olana çıkar.
  const benimGorevimVar = (gorevler ?? []).some((g) => g.assignee_id === ben.id && bekliyorMu(g));
  const gorevlerimGoster = benimGorevimVar;

  // Grubun ortak sunum klasörü (HYMF Google hesabında; Vercel'de SUNUM_KLASORU_URL).
  const sunumArsivi = process.env.SUNUM_KLASORU_URL?.trim();

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-6">
        <DonenLogo genislik={80} ustte />
        <div className="min-w-0 flex-1">
          <SayfaBasligi
            baslik={`Merhaba, ${ilkAd(ben.full_name)}`}
            aciklama={bugunMetni()}
            eylemler={
              sunumArsivi ? (
                <a href={sunumArsivi} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: 'secondary' })}>
                  Sunum arşivi <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              ) : undefined
            }
          />
        </div>
      </div>

      <AcilirBolum baslik="Başlamadan önce" ozet="Portal ne işe yarar, kısaca.">
        <ul className="list-disc space-y-1 pl-5">
          <li>Toplantılar ve Takvim: grubun toplantıları ve etkinlikleri. Takvimini telefonuna bağlayabilirsin.</li>
          <li>Duyurular: gruptan gelen haberler.</li>
          <li>Kılavuzlar: VASP kurulumu, hesap kılavuzları ve betikler.</li>
          <li>Diğer menüsü: görevler, sunumlar, formlar, kaynaklar, dersler, üyeler ve çalışma alanın.</li>
        </ul>
      </AcilirBolum>

      <YaklasanToplantilar toplantilar={toplantilar} bugun={bugun} />
      <SonDuyurular duyurular={duyurular} />
      <BuHafta ogeler={hafta} benId={ben.id} bugun={bugun} />

      <div className="space-y-3">
        {takvimKutusu && (
          <AcilirBolum baslik="Takvimini bağla" ozet="Toplantılar telefonundaki takvime düşsün.">
            <TakvimEkleKutusu token={takvimKutusu.token} yalnizIndirdi={takvimKutusu.baglanti.sonIstemci === 'tarayici'} />
          </AcilirBolum>
        )}
        {gorevlerimGoster && (
          <AcilirBolum baslik="Görevlerim" ozet="Bekleyen görevlerin.">
            <GorevlerimPaneli gorevler={gorevler} benId={ben.id} yonetebilir={yonetebilir} bugun={bugun} />
          </AcilirBolum>
        )}
        {hocaMi && (
          <AcilirBolum baslik="Görev dağılımı">
            <GorevDagilimi gorevler={gorevler} bugun={bugun} />
          </AcilirBolum>
        )}
        <AcilirBolum baslik={hocaMi ? 'Öğrencilerim' : 'Çalışma alanım'}>
          {hocaMi ? <OgrencilerOzeti satirlar={ogrenciler} /> : <CalismaAlanimBaglantisi />}
        </AcilirBolum>
      </div>
    </div>
  );
}
