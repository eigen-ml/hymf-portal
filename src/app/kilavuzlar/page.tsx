import { readFile } from 'node:fs/promises';
import path from 'node:path';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireMember } from '@/lib/auth/dal';
import { KILAVUZLAR, type KilavuzDosyasi } from '@/lib/kilavuz/liste';
import { CodeBlock } from '@/components/CodeBlock';
import { AcilirBolum, BosDurum, Panel, SayfaBasligi, Uyari, buttonClass } from '@/components/ui';
import { GenelNotlar } from './GenelNotlar';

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

// Paketteki metin betikleri (bader ikili dosya, gösterilmez). icerik/hesap-betikleri/ paketle aynı içerik.
const BETIKLER = [
  'orfoz_std', 'hamsi_std', 'barbun_std',
  'orfoz_gam', 'hamsi_gam', 'barbun_gam',
  'orfoz_ncl', 'hamsi_ncl', 'barbun_ncl',
  'chgsum.pl',
];

export default async function Page() {
  const ben = await requireMember();
  // Lisans öğrencileri şimdilik yalnız Eduline kullanır; TRUBA bölümü onlar için kapalı ve etiketli gelir.
  const lisans = ben.kadro === 'lisans';

  const betikler = await Promise.all(
    BETIKLER.map(async (ad) => ({
      ad,
      icerik: await readFile(path.join(process.cwd(), 'icerik', 'hesap-betikleri', ad), 'utf8'),
    })),
  );

  // Lisanslı VASP paketinin Drive bağlantısı repoda durmaz; Vercel'de VASP_PAKET_URL. Sayfa yalnız üyelere açık.
  const vaspPaketUrl = process.env.VASP_PAKET_URL?.trim();

  const pdfler = KILAVUZLAR.filter((k) => k.tur === 'pdf');
  const paketler = KILAVUZLAR.filter((k) => k.tur === 'paket');
  const ornekler = KILAVUZLAR.filter((k) => k.tur === 'veri' || k.tur === 'sunum');

  const trubaListesi = (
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
      {pdfler.map((k) => (
        <li key={k.dosya} className="px-5 py-4 sm:px-6">
          <Link href={`/kilavuzlar/${encodeURIComponent(k.dosya)}`} className="text-lg font-semibold text-ink hover:text-link">
            {k.baslik}
          </Link>
          <p className="mt-1 text-sm text-ink-2">{k.aciklama}</p>
          <p className="mt-1 text-sm text-ink-3">PDF, {k.bilgi}</p>
        </li>
      ))}
    </ul>
  );

  const edulineBolumu = (
    <Panel baslik="Eduline (okul bilgisayarı)" govdeSinifi="p-0">
      <ul className="divide-y divide-line">
        <li className="px-5 py-4 sm:px-6">
          <Link href="/kilavuzlar/eduline" className="text-lg font-semibold text-ink hover:text-link">
            Eduline bilgisayarı
          </Link>
          <p className="mt-1 text-sm text-ink-2">Sunucuya bağlanma, kendi klasörünü açma ve dosya aktarma için kısa kılavuz.</p>
          <p className="mt-1 text-sm text-ink-3">Sayfa</p>
        </li>
      </ul>
    </Panel>
  );

  const trubaBolumu = lisans ? (
    <AcilirBolum baslik="TRUBA" ozet="Yüksek lisans ve üzeri için. Lisans öğrencileri şimdilik kullanmaz.">
      <div className="-mx-4 -my-5 sm:-mx-6">{pdfler.length === 0 ? null : trubaListesi}</div>
    </AcilirBolum>
  ) : (
    <Panel baslik="TRUBA" govdeSinifi="p-0">
      {pdfler.length === 0 ? (
        <div className="p-5 sm:p-6">
          <BosDurum baslik="Henüz kılavuz yok" aciklama="Kılavuzlar eklenince burada görünür." />
        </div>
      ) : (
        trubaListesi
      )}
    </Panel>
  );

  const kilavuzlar = (
    <div className="space-y-8">
      {lisans ? (
        <>
          {edulineBolumu}
          {trubaBolumu}
        </>
      ) : (
        <>
          {trubaBolumu}
          {edulineBolumu}
        </>
      )}
    </div>
  );

  // Betikler grubun TRUBA betikleri; paketteki -A satırı ve VASP yolu bu sayfadaki kuruluma göre ayarlandı.
  const dosyalar = (
    <div className="space-y-8">
      <Panel baslik="Hesap betikleri" govdeSinifi="p-0">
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
          <p className="font-semibold text-ink">Betiklerin içi</p>
          <p>Paketi indirmeden bakmak ya da kopyalamak için. Tıklayınca açılır.</p>
          <div className="space-y-2">
            {betikler.map((b) => (
              <AcilirBolum key={b.ad} baslik={<span className="font-mono">{b.ad}</span>} kucuk>
                <div className="px-4 pb-1">
                  <CodeBlock title={b.ad} language={b.ad.endsWith('.pl') ? 'perl' : 'bash'} code={b.icerik.trimEnd()} />
                </div>
              </AcilirBolum>
            ))}
          </div>
        </div>
      </Panel>

      <Panel baslik="Örnek dosyalar" govdeSinifi="p-0">
        <ul className="divide-y divide-line">
          {ornekler.map((k) => (
            <DosyaSatiri key={k.dosya} k={k} />
          ))}
        </ul>
      </Panel>

      <Uyari tone="bilgi" baslik="POTCAR">
        POTCAR dosyaları VASP paketindeki <Kod>pseudoPOT</Kod> klasöründe (ör. <Kod>pseudoPOT/PP_GGA/Si/POTCAR</Kod>). VASP
        lisansı gereği burada ayrıca paylaşılmıyor.
      </Uyari>
    </div>
  );

  return (
    <div className="space-y-8">
      <SayfaBasligi
        baslik="Kurulum ve Kılavuzlar"
        aciklama="TRUBA'da VASP kurulumu, giriş dosyaları, grubun hesap kılavuzları ve betikler."
      />

      <GenelNotlar
        vaspPaketUrl={vaspPaketUrl?.startsWith('https://') ? vaspPaketUrl : undefined}
        kilavuzlar={kilavuzlar}
        dosyalar={dosyalar}
        baslangicSekmesi={lisans ? 'kilavuzlar' : undefined}
      />
    </div>
  );
}
