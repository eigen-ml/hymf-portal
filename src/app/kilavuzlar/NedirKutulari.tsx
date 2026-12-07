import Link from 'next/link';
import { AcilirBolum } from '@/components/ui';

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

/**
 * "VASP nedir" ve "TRUBA nedir", Kurulum sekmesinin başında. Her cümle ya VASP Wiki'den (vasp.at, 7 Ara 2026) ya da
 * bu sitedeki TRUBA kılavuzlarından (docs.truba.gov.tr'den alınmış) geliyor. TRUBA'nın açılımı ve işleten kurum
 * docs.truba.gov.tr sertifika hatası verdiği için doğrulanamadı, yazılmadı.
 */
export function NedirKutulari({ lisans }: { lisans: boolean }) {
  const vasp = (
    <AcilirBolum baslik="VASP nedir" acik={lisans || undefined}>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          VASP, Vienna Ab initio Simulation Package&apos;in kısası. Atom ölçeğinde malzeme modellemesini ilk ilkelerden yapan
          bir programdır.
        </li>
        <li>
          Biz onunla yoğunluk fonksiyoneli teorisi (DFT) hesabı yapıyoruz: bir malzemenin yapısı, bant yapısı, DOS&apos;u,
          fononu ve optik özelliği gibi.
        </li>
        <li>Program dört giriş dosyası okur. Hepsini hesap klasörüne sen koyarsın.</li>
        <li>
          <Kod>INCAR</Kod>: ne hesaplanacağını ve nasıl hesaplanacağını söyleyen merkezi dosya.
        </li>
        <li>
          <Kod>POSCAR</Kod>: malzemenin yapısı, yani hücre ve atomların yeri.
        </li>
        <li>
          <Kod>KPOINTS</Kod>: Brillouin bölgesini örnekleyen k noktaları.
        </li>
        <li>
          <Kod>POTCAR</Kod>: her element için potansiyel dosyası. Hepsi Dosyalar sekmesindeki POTCAR bölümünden indirilir.
          VASP lisanslı bir programdır, dosyaları grup dışıyla paylaşma.
        </li>
        <li>Hesap bitince sonuçlar <Kod>OUTCAR</Kod> ve <Kod>CONTCAR</Kod> gibi dosyalara yazılır.</li>
        <li>
          Her INCAR etiketinin anlamı{' '}
          <Link href="/kilavuzlar/incar" className="text-link underline">
            INCAR sayfalarında
          </Link>
          .
        </li>
      </ul>
    </AcilirBolum>
  );

  const truba = (
    <AcilirBolum baslik="TRUBA nedir" acik={!lisans || undefined}>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          TRUBA, hesap yapmak için bağlandığımız uzak bir bilgisayar kümesidir (sunucu). Hesabı kendi bilgisayarında değil
          orada çalıştırırsın.
        </li>
        <li>
          Bağlanmak için TRUBA hesabı, OpenVPN ve SSH gerekir. Bu sayfadaki Kurulum adımları bunu sırayla anlatır.
        </li>
        <li>
          İşler SLURM ile gönderilir: betik hazırlarsın, <Kod>sbatch</Kod> ile kuyruğa verirsin, sıran gelince çalışır.
        </li>
        <li>
          Grubun kullandığı kuyruklar barbun, hamsi ve orfoz. Hangisinin daha erken başlatacağını bulan betik{' '}
          <Link href="/kilavuzlar/truba-kuyruk" className="text-link underline">
            kuyruk sayfasında
          </Link>
          .
        </li>
        <li>
          Hesap dosyaları <Kod>/arf/scratch/$USER</Kod> altında durur.
        </li>
        <li>Yüksek lisans ve üzeri için. Lisans öğrencileri şimdilik TRUBA kullanmıyor.</li>
      </ul>
    </AcilirBolum>
  );

  return (
    <div className="space-y-3">
      {lisans ? (
        <>
          <div className="rounded-lg border border-line bg-sunken p-4 text-sm leading-relaxed text-ink-2 sm:p-5">
            <strong className="text-ink">Lisans öğrencisiysen</strong> şimdilik okuldaki Eduline bilgisayarını kullanırsın.
            Önce{' '}
            <Link href="/kilavuzlar/eduline" className="text-link underline">
              Eduline kılavuzuna
            </Link>{' '}
            bak. Bu sekmenin geri kalanı TRUBA içindir, sana lazım değil.
          </div>
          {vasp}
          {truba}
        </>
      ) : (
        <>
          {vasp}
          {truba}
          <div className="rounded-lg border border-line bg-sunken p-4 text-sm leading-relaxed text-ink-2 sm:p-5">
            Ağırlık TRUBA&apos;da. Okuldaki Eduline bilgisayarı için{' '}
            <Link href="/kilavuzlar/eduline" className="text-link underline">
              Eduline kılavuzu
            </Link>
            .
          </div>
        </>
      )}
    </div>
  );
}
