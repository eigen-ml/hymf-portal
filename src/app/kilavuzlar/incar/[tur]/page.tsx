import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireMember } from '@/lib/auth/dal';
import { INCAR_HESAPLARI } from '@/lib/kilavuz/incar';
import { SayfaBasligi, Uyari } from '@/components/ui';
import { IncarBolumu } from '../EtiketTablosu';

export function generateStaticParams() {
  return INCAR_HESAPLARI.map((h) => ({ tur: h.id }));
}

export default async function Page({ params }: { params: Promise<{ tur: string }> }) {
  await requireMember();
  const { tur } = await params;
  const hesap = INCAR_HESAPLARI.find((h) => h.id === tur);
  if (!hesap) notFound();

  return (
    <div className="space-y-8">
      <SayfaBasligi baslik={`INCAR: ${hesap.ad}`} aciklama={hesap.ozet} />
      <p className="text-sm text-ink-3">
        <Link href="/kilavuzlar/incar" className="text-link underline">
          Tüm INCAR sayfaları
        </Link>
        . Kaynak: {hesap.kaynak}.
      </p>

      {hesap.dosyalar.map((d) => (
        <IncarBolumu key={d.baslik} dosya={d} />
      ))}

      {hesap.notlar && (
        <Uyari tone="bilgi" baslik="Not">
          <ul className="list-disc space-y-1 pl-5">
            {hesap.notlar.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </Uyari>
      )}
      <p className="text-sm text-ink-3">
        INCAR metni kılavuzdan olduğu gibi alındı. ENCUT, k ağı, ISPIN ve MAGMOM gibi değerler her sistem için ayrıca
        seçilir; bu sayfa seçim önermez. Varsayılanlar VASP Wiki&apos;nin etiket sayfalarından.
      </p>
    </div>
  );
}
