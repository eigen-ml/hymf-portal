import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireMember } from '@/lib/auth/dal';
import { KILAVUZLAR, type KilavuzDosyasi } from '@/lib/kilavuz/liste';
import { paketDosyalari } from '@/lib/kilavuz/paket';
import { CodeBlock } from '@/components/CodeBlock';
import { AcilirBolum, BosDurum, SayfaBasligi, Uyari, buttonClass } from '@/components/ui';
import { GenelNotlar } from './GenelNotlar';
import { TrubaNedir, VaspNedir } from './NedirKutulari';
import { PaketGezgini } from './PaketGezgini';

function DosyaSatiri({ k }: { k: KilavuzDosyasi }) {
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className={k.tur === 'sunum' ? 'font-semibold text-ink' : 'font-mono text-sm font-semibold text-ink'}>{k.baslik}</p>
        <p className="mt-1 text-sm text-ink-2">{k.aciklama}</p>
        {k.tur !== 'veri' && <p className="mt-1 text-sm text-ink-3">{k.bilgi}</p>}
      </div>
      <a href={`/kilavuzlar/dosya/${k.dosya}?indir=1`} className={buttonClass({ variant: 'secondary' })}>
        <Download className="size-4" aria-hidden="true" />
        İndir
      </a>
    </li>
  );
}

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

/** Liste içeren açılır bölüm: satırlar kutunun kenarına kadar uzanır. */
function ListeBolumu({
  baslik,
  ozet,
  acik,
  not,
  children,
}: {
  baslik: string;
  ozet?: string;
  acik?: boolean;
  not?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <AcilirBolum baslik={baslik} ozet={ozet} acik={acik}>
      <div className="-mx-4 -my-5 sm:-mx-6">
        {not && <div className="space-y-2 border-b border-line px-5 py-4 sm:px-6">{not}</div>}
        {children}
      </div>
    </AcilirBolum>
  );
}

export default async function Page() {
  const ben = await requireMember();
  // Lisans öğrencileri yalnız Eduline kullanır, TRUBA onlara hiç gösterilmez. Yüksek lisans ve üzeri TRUBA'yı
  // kullanır; Eduline (okuldaki bilgisayarlar) onlar için ayrı bir bölümde, yalnız bağlanma kılavuzu olarak durur.
  const lisans = ben.kadro === 'lisans';

  const paketIci = lisans ? [] : await paketDosyalari();

  // Lisanslı VASP paketinin Drive bağlantısı repoda durmaz; Vercel'de VASP_PAKET_URL. Sayfa yalnız üyelere açık.
  const vaspPaketUrl = process.env.VASP_PAKET_URL?.trim();
  // POTCAR klasörünün (pseudoPOT) Drive bağlantısı. Repoya konmaz (repo herkese açık, VASP lisansı); Vercel'de POTCAR_URL.
  const potcarUrl = process.env.POTCAR_URL?.trim().startsWith('https://') ? process.env.POTCAR_URL.trim() : undefined;

  // TRUBA'ya özel PDF (hesap aktivasyonu) TRUBA bölümünde, hesap kılavuzları herkes için ayrı bölümde.
  const trubaPdfleri = KILAVUZLAR.filter((k) => k.tur === 'pdf' && k.dosya.startsWith('truba-'));
  const pdfler = KILAVUZLAR.filter((k) => k.tur === 'pdf' && !k.dosya.startsWith('truba-'));
  const paketler = KILAVUZLAR.filter((k) => k.tur === 'paket');
  // walk betikleri TRUBA ve Eduline'da farklı dosyalar. Lisans yalnız Eduline'dakileri görür; yüksek lisansta
  // TRUBA'nınki önce gelir.
  const walklar = KILAVUZLAR.filter(
    (k) => k.tur === 'veri' && k.sunucu && (!lisans || k.sunucu === 'eduline'),
  ).sort((a, b) => (a.sunucu === 'truba' ? 0 : 1) - (b.sunucu === 'truba' ? 0 : 1));
  const ornekler = KILAVUZLAR.filter((k) => (k.tur === 'veri' && !k.sunucu) || k.tur === 'sunum');

  const pdfSatiri = (k: KilavuzDosyasi) => (
    <li key={k.dosya} className="px-5 py-4 sm:px-6">
      <Link href={`/kilavuzlar/${encodeURIComponent(k.dosya)}`} className="text-lg font-semibold text-ink hover:text-link">
        {k.baslik}
      </Link>
      <p className="mt-1 text-sm text-ink-2">{k.aciklama}</p>
      <p className="mt-1 text-sm text-ink-3">PDF, {k.bilgi}</p>
    </li>
  );

  const trubaBolumu = (
    <ListeBolumu baslik="TRUBA" ozet="İş gönderme, kuyruk seçimi, hesap aktivasyonu" acik>
      <ul className="divide-y divide-line">
        <li className="px-5 py-4 sm:px-6">
          <Link href="/kilavuzlar/truba-kuyruk" className="text-lg font-semibold text-ink hover:text-link">
            TRUBA&apos;da iş gönderme ve kuyruk seçimi
          </Link>
          <p className="mt-1 text-sm text-ink-2">
            Kuyruklar tablosu, işin en erken başlayacağı kuyruğu bulan kuyruk_sec.sh, temiz walk_std şablonu ve fonon bellek
            hatası notu.
          </p>
          <p className="mt-1 text-sm text-ink-3">Sayfa</p>
        </li>
        {trubaPdfleri.map(pdfSatiri)}
      </ul>
    </ListeBolumu>
  );

  // Kılavuzlar Eduline'daki hesaplardan yazıldı. İçlerindeki "sbatch walk_std" ve walk_z sunucuya göre okunmalı.
  const hesapKilavuzlari = (
    <ListeBolumu
      baslik="Hesap kılavuzları"
      ozet="Bant, DOS, fonon, optik, Bader ve diğerleri"
      acik
      not={
        lisans ? (
          <p className="text-sm leading-relaxed text-ink-2">
            Kılavuzlardaki <Kod>sbatch walk_std</Kod> Eduline&apos;daki <Kod>walk_std</Kod> demek. Relax (iki adımı da),
            strain ve yakınsama <Kod>walk_z</Kod> ile, diğer hesaplar <Kod>walk_std</Kod> ile gider. Fononda{' '}
            <Kod>walk_z</Kod> kullanılmaz.
          </p>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-ink-2">
              Kılavuzlardaki <Kod>sbatch walk_std</Kod>, hangi sunucudaysan oranın <Kod>walk_std</Kod>&apos;si demek. TRUBA ve
              Eduline&apos;daki walk dosyaları aynı değil, Dosyalar sekmesinde ikisi ayrı duruyor.
            </p>
            <p className="text-sm leading-relaxed text-ink-2">
              <Kod>walk_z</Kod> yalnız Eduline&apos;da var, TRUBA&apos;da yok. TRUBA&apos;da relax&apos;ta vakumu INCAR&apos;daki{' '}
              <Kod>LATTICE_CONSTRAINTS</Kod> sabitler, iş <Kod>walk_std</Kod> ile gider. Kılavuzda <Kod>walk_z</Kod> geçen yer
              TRUBA için geçerli değil.
            </p>
          </>
        )
      }
    >
      <ul className="divide-y divide-line">
        {lisans && (
          <li className="px-5 py-4 sm:px-6">
            <Link href="/kilavuzlar/yakinsama-strain" className="text-lg font-semibold text-ink hover:text-link">
              Yakınsama ve strain
            </Link>
            <p className="mt-1 text-sm text-ink-2">
              ENCUT ve k ağı yakınsaması, relax sonrası strain hesapları; klasörleri açıp işleri gönderen döngülerle.
            </p>
            <p className="mt-1 text-sm text-ink-3">Sayfa, Eduline için</p>
          </li>
        )}
        {pdfler.map(pdfSatiri)}
      </ul>
      {pdfler.length === 0 && (
        <div className="p-5 sm:p-6">
          <BosDurum baslik="Henüz kılavuz yok" aciklama="Kılavuzlar eklenince burada görünür." />
        </div>
      )}
    </ListeBolumu>
  );

  const edulineBolumu = (
    <ListeBolumu
      baslik="Eduline (okul bilgisayarı)"
      ozet="Bağlanma, kendi klasörün, hesap gönderme"
      acik={lisans}
    >
      <ul className="divide-y divide-line">
        <li className="px-5 py-4 sm:px-6">
          <Link href="/kilavuzlar/eduline" className="text-lg font-semibold text-ink hover:text-link">
            Eduline bilgisayarı
          </Link>
          <p className="mt-1 text-sm text-ink-2">Sunucuya bağlanma, kendi klasörünü açma ve dosya aktarma için kısa kılavuz.</p>
          <p className="mt-1 text-sm text-ink-3">Sayfa</p>
        </li>
      </ul>
    </ListeBolumu>
  );

  const incarBolumu = (
    <ListeBolumu baslik="INCAR" ozet="Her hesap türünün INCAR dosyası">
      <ul className="divide-y divide-line">
        <li className="px-5 py-4 sm:px-6">
          <Link href="/kilavuzlar/incar" className="text-lg font-semibold text-ink hover:text-link">
            Her hesap türünün INCAR dosyası
          </Link>
          <p className="mt-1 text-sm text-ink-2">
            Relax, SC, bant, DOS, optik, fonon ve Bader. Dosya olduğu gibi, altında etiket etiket tablo ve VASP&apos;ın
            varsayılanları.
          </p>
          <p className="mt-1 text-sm text-ink-3">Sayfa</p>
        </li>
      </ul>
    </ListeBolumu>
  );

  const kilavuzlar = (
    <div className="space-y-4">
      {lisans ? (
        <>
          {edulineBolumu}
          {hesapKilavuzlari}
          {incarBolumu}
        </>
      ) : (
        <>
          {trubaBolumu}
          {hesapKilavuzlari}
          {edulineBolumu}
          {incarBolumu}
        </>
      )}
    </div>
  );

  // Betikler grubun TRUBA betikleri; paketteki -A satırı ve VASP yolu bu sayfadaki kuruluma göre ayarlandı.
  const dosyalar = (
    <div className="space-y-4">
      {lisans && (
        <Uyari tone="bilgi" baslik="Hesap betikleri sunucuda hazır">
          Eduline&apos;da <Kod>walk_std</Kod> ve <Kod>walk_z</Kod> ana dizinde hazır, indirmene gerek yok. Nasıl kopyalanacağı{' '}
          <Link href="/kilavuzlar/eduline#calistir" className="text-link underline">
            Eduline sayfasında
          </Link>
          . POTCAR bölümü sana da lazım.
        </Uyari>
      )}

      {!lisans && (
        <AcilirBolum baslik="Hesap betikleri" ozet="barbun, hamsi ve orfoz için vasp_std, vasp_gam, vasp_ncl">
          <div className="-mx-4 -my-5 sm:-mx-6">
            <ul className="divide-y divide-line">
              {paketler.map((k) => (
                <DosyaSatiri key={k.dosya} k={k} />
              ))}
            </ul>
            <div className="space-y-3 border-t border-line px-5 py-4 text-sm leading-relaxed text-ink-2 sm:px-6">
              <p>
                Dosya adı kuyruğu ve programı söyler: <Kod>hamsi_std</Kod> hamsi kuyruğunda <Kod>vasp_std</Kod> çalıştırır.{' '}
                <Kod>vasp_std</Kod> olağan hesap, <Kod>vasp_gam</Kod> yalnız Γ noktalı hesap, <Kod>vasp_ncl</Kod> spin-yörünge
                (kolinear olmayan) hesap içindir. Çıktı <Kod>vasp_sonuc.out</Kod>, hatalar <Kod>vasp_hata.err</Kod> dosyasına
                yazılır.
              </p>
              <p>
                Her betikte iki satır kendine göre olmalı: <Kod>#SBATCH -A</Kod> satırındaki kullanıcı adı ve son satırdaki VASP
                yolu. Yol bu sayfadaki kurulumla gelen <Kod>/arf/scratch/$USER/vasp.6.6.0/bin_cpu</Kod>; VASP&apos;ı başka yere
                kurduysan son satırı kendi yoluna göre değiştir.
              </p>
              <AcilirBolum kucuk baslik="Paketi TRUBA'ya yükle ve kullan" ozet="Gönder, aç, kullanıcı adını yaz, kopyala">
                <p className="font-semibold text-ink">1. Paketi TRUBA&apos;ya gönder</p>
                <p>
                  Mac ve Linux&apos;ta Terminal&apos;de aşağıdaki komut; Windows&apos;ta WinSCP ile sürükle (
                  <a href="#adim-gonder" className="text-link underline">
                    Kurulum, adım 6
                  </a>
                  ).
                </p>
                <CodeBlock code="scp ~/Downloads/hesap-betikleri.tar.gz kullanici_adiniz@172.16.6.12:/arf/scratch/kullanici_adiniz/" />
                <p className="font-semibold text-ink">2. TRUBA&apos;da paketi aç, kullanıcı adını betiklere yaz</p>
                <CodeBlock
                  code={
                    'cd /arf/scratch/$USER && tar xzf hesap-betikleri.tar.gz\n' +
                    'sed -i "s/KULLANICI_ADINIZ/$USER/" hesap_betikleri/*_std hesap_betikleri/*_gam hesap_betikleri/*_ncl\n' +
                    'grep -- "-A " hesap_betikleri/hamsi_std'
                  }
                />
                <p>Son satır kendi kullanıcı adını göstermeli.</p>
                <p className="font-semibold text-ink">3. Hesap klasöründe betiği kopyala ve gönder</p>
                <CodeBlock code={'cp /arf/scratch/$USER/hesap_betikleri/hamsi_std .\nsbatch hamsi_std'} />
                <p>
                  Bader hesabında <Kod>chgsum.pl</Kod> ve <Kod>bader</Kod>&apos;ı da aynı yerden hesap klasörüne kopyala:{' '}
                  <Kod>cp /arf/scratch/$USER/hesap_betikleri/{'{chgsum.pl,bader}'} .</Kod>
                </p>
              </AcilirBolum>
              <AcilirBolum kucuk baslik="Paketin içi" ozet="İndirmeden bakmak ya da kopyalamak için">
                <PaketGezgini dosyalar={paketIci} />
              </AcilirBolum>
            </div>
          </div>
        </AcilirBolum>
      )}

      <AcilirBolum
        baslik="walk betikleri"
        ozet={lisans ? 'Eduline: walk_std ve walk_z' : 'TRUBA ve Eduline için ayrı dosyalar'}
      >
        <div className="-mx-4 -my-5 sm:-mx-6">
          <p className="border-b border-line px-5 py-4 text-sm leading-relaxed text-ink-2 sm:px-6">
            {lisans ? (
              <>
                Eduline&apos;da iki betik var. <Kod>walk_z</Kod> relax, strain ve yakınsama için (c eksenini sabit tutar),{' '}
                <Kod>walk_std</Kod> diğer hesaplar için. İkisi de sunucuda hazır, buradan yalnız bakmak için.
              </>
            ) : (
              <>
                TRUBA ve Eduline&apos;daki walk dosyaları farklı, birinin dosyası ötekinde çalışmaz. Hangi sunucudaysan onunkini
                kullan. <Kod>walk_z</Kod> yalnız Eduline&apos;da var.
              </>
            )}
          </p>
          <ul className="divide-y divide-line">
            {walklar.map((k) => (
              <DosyaSatiri key={k.dosya} k={k} />
            ))}
          </ul>
        </div>
      </AcilirBolum>

      <AcilirBolum baslik="Örnek dosyalar" ozet="POSCAR ve sunum taslağı">
        <div className="-mx-4 -my-5 sm:-mx-6">
          <ul className="divide-y divide-line">
            {ornekler.map((k) => (
              <DosyaSatiri key={k.dosya} k={k} />
            ))}
          </ul>
        </div>
      </AcilirBolum>

      <AcilirBolum baslik="POTCAR" ozet="Grubun VASP lisansı kapsamında, yalnız grup üyeleri">
        <p>
          POTCAR dosyaları <Kod>pseudoPOT</Kod> klasöründe, elementin adıyla (ör. <Kod>pseudoPOT/PP_GGA/Si/POTCAR</Kod>).
          VASP paketinin içinde de var.
        </p>
        <p>
          Bu dosyalar grubumuzun VASP lisansı kapsamındadır. Bağlantıyı ve dosyaları grup dışında kimseyle paylaşma, başka bir
          yere yükleme.
        </p>
        {potcarUrl ? (
          <a href={potcarUrl} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: 'primary' })}>
            <Download className="size-4" aria-hidden="true" />
            POTCAR klasörünü indir (yalnız grup üyeleri)
          </a>
        ) : (
          <Uyari tone="uyari">POTCAR bağlantısı henüz eklenmedi, Ata&apos;ya yazın.</Uyari>
        )}
      </AcilirBolum>
    </div>
  );

  return (
    <div className="space-y-8">
      <SayfaBasligi
        baslik="Kılavuzlar"
        aciklama={
          lisans
            ? 'Eduline: giriş dosyaları, hesap kılavuzları, strain ve yakınsama, betikler.'
            : 'VASP, TRUBA ve Eduline: kurulum, giriş dosyaları, hesap kılavuzları, betikler.'
        }
      />

      <GenelNotlar
        vaspPaketUrl={vaspPaketUrl?.startsWith('https://') ? vaspPaketUrl : undefined}
        kilavuzlar={kilavuzlar}
        nedir={
          lisans ? undefined : (
            <div className="space-y-3">
              <VaspNedir />
              <TrubaNedir />
              <div className="rounded-lg border border-line bg-sunken p-4 text-sm leading-relaxed text-ink-2 sm:p-5">
                Okuldaki Eduline bilgisayarı için{' '}
                <Link href="/kilavuzlar/eduline" className="text-link underline">
                  Eduline kılavuzu
                </Link>
                .
              </div>
            </div>
          )
        }
        vaspNedir={lisans ? <VaspNedir acik /> : undefined}
        dosyalar={dosyalar}
        baslangicSekmesi={lisans ? 'kilavuzlar' : undefined}
        lisans={lisans}
      />
    </div>
  );
}
