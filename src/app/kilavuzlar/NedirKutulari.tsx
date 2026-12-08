import Link from 'next/link';
import { AcilirBolum } from '@/components/ui';

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

/**
 * "VASP nedir" ve "TRUBA nedir". Her cümle ya VASP Wiki'den (vasp.at, 7 Ara 2026) ya da bu sitedeki TRUBA
 * kılavuzlarından (docs.truba.gov.tr'den alınmış) geliyor. TRUBA'nın açılımı ve işleten kurum docs.truba.gov.tr
 * sertifika hatası verdiği için doğrulanamadı, yazılmadı. VASP nedir lisans öğrencisine Giriş dosyaları sekmesinde,
 * TRUBA nedir yalnız yüksek lisans ve üzerine Kurulum sekmesinde gösterilir.
 */
export function VaspNedir({ acik }: { acik?: boolean }) {
  return (
    <AcilirBolum baslik="VASP nedir" acik={acik}>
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
}

export function TrubaNedir() {
  return (
    <AcilirBolum baslik="TRUBA nedir" acik>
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
      </ul>
    </AcilirBolum>
  );
}
