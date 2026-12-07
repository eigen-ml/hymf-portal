import Link from 'next/link';
import { requireMember } from '@/lib/auth/dal';
import { ETIKETLER, INCAR_HESAPLARI, VARSAYILAN_TABLOSU, wikiBaglantisi } from '@/lib/kilavuz/incar';
import { Panel, SayfaBasligi } from '@/components/ui';

export default async function Page() {
  await requireMember();

  return (
    <div className="space-y-8">
      <SayfaBasligi baslik="INCAR" aciklama="Her hesap türünün INCAR dosyası ve etiketlerin tablosu." />

      <Panel baslik="Hesap türleri" govdeSinifi="p-0">
        <ul className="divide-y divide-line">
          {INCAR_HESAPLARI.map((h) => (
            <li key={h.id} className="px-5 py-4 sm:px-6">
              <Link href={`/kilavuzlar/incar/${h.id}`} className="text-lg font-semibold text-ink hover:text-link">
                {h.ad}
              </Link>
              <p className="mt-1 text-sm text-ink-2">{h.ozet}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel baslik="INCAR'da yazmazsan">
        <p className="mb-4 text-sm leading-relaxed text-ink-2">
          Yazmadığın etiket VASP&apos;ın varsayılan değerini alır. Aşağıdaki tablo kılavuzlardaki INCAR&apos;larda geçen
          başlıca etiketlerin varsayılanlarını gösterir. Varsayılan bir fizik seçimi değildir; sistemine uyup uymadığını
          kendin değerlendir.
        </p>
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-sunken text-ink-2">
              <tr>
                <th className="px-3 py-2 font-medium">Etiket</th>
                <th className="px-3 py-2 font-medium">Varsayılan</th>
                <th className="px-3 py-2 font-medium">Ne işe yarar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top text-ink-2">
              {VARSAYILAN_TABLOSU.map((e) => (
                <tr key={e}>
                  <td className="px-3 py-2 font-mono font-semibold text-ink">
                    <a href={wikiBaglantisi(e)} target="_blank" rel="noopener noreferrer" className="text-link underline">
                      {e}
                    </a>
                  </td>
                  <td className="px-3 py-2">{ETIKETLER[e].varsayilan}</td>
                  <td className="px-3 py-2">{ETIKETLER[e].ne}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-3">Kaynak: VASP Wiki etiket sayfaları (7 Ara 2026). Sürüme göre değişebilir.</p>
      </Panel>
    </div>
  );
}
