import Link from 'next/link';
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
  // Lisans öğrencileri şimdilik yalnız Eduline kullanır, kılavuzları TRUBA'dakinden farklı. Panoda en üstte yol gösterilir.
  const lisans = ben.kadro === 'lisans';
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

      {lisans && <LisansYolu />}

      <AcilirBolum baslik="Başlamadan önce" ozet="Portal ne işe yarar, kısaca.">
        <ul className="list-disc space-y-1 pl-5">
          <li>Toplantılar ve Takvim: grubun toplantıları ve etkinlikleri. Takvimini telefonuna bağlayabilirsin.</li>
          <li>Duyurular: gruptan gelen haberler.</li>
          <li>
            {lisans
              ? 'Kılavuzlar: hesaplarını okulun Eduline bilgisayarında yaparsın. TRUBA kısımları sana göre değil.'
              : 'Kılavuzlar: VASP kurulumu, hesap kılavuzları ve betikler.'}
          </li>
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

const LISANS_ADIMLARI: { ad: string; ne: string; href: string }[] = [
  { ad: "Eduline'a bağlan", ne: 'Okul bilgisayarına giriş ve kendi klasörün', href: '/kilavuzlar/eduline' },
  { ad: 'Giriş dosyalarını hazırla', ne: 'POSCAR, POTCAR, KPOINTS, INCAR', href: '/kilavuzlar#giris' },
  { ad: 'Relax', ne: 'Relax, strain, yakınsama walk_z ile, vakum sabit', href: '/kilavuzlar/eduline#calistir' },
  { ad: 'Diğer hesaplar', ne: 'Bant, DOS, optik, fonon: walk_std ile', href: '/kilavuzlar#kilavuzlar' },
];

/** Lisans öğrencisine panoda en üstte hesap yolu. Hepsi Eduline'a göre. */
function LisansYolu() {
  return (
    <section aria-labelledby="lisans-yolu" className="space-y-3 rounded-lg border-2 border-primary bg-surface p-4 sm:p-6">
      <div>
        <h2 id="lisans-yolu" className="text-lg font-semibold text-ink">
          Hesap yapacaksan buradan başla
        </h2>
        <p className="mt-1 text-sm text-ink-2">
          Lisans öğrencileri okulun Eduline bilgisayarını kullanır. Oradaki VASP eski sürüm, adımlar TRUBA&apos;dakinden farklı.
        </p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LISANS_ADIMLARI.map(({ ad, ne, href }, i) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-start gap-3 rounded-lg border border-line bg-surface p-4 transition hover:border-primary"
            >
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{ad}</span>
                <span className="mt-0.5 block text-sm text-ink-2">{ne}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink-2">
        Bir adımda takılırsan sağ alttaki sohbete yaz, Eduline&apos;a göre cevap verir.
      </p>
    </section>
  );
}
