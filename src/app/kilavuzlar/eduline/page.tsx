import Link from 'next/link';
import { requireMember } from '@/lib/auth/dal';
import { CodeBlock } from '@/components/CodeBlock';
import { SayfaBasligi, Uyari } from '@/components/ui';

// Sunucu adresi ve kullanıcı adı Ata'dan (7 Ara 2026). Şifre sayfada yok, grup yöneticisinden alınır.
const ADRES = '80.251.38.156';
const KULLANICI = 'user2';

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

function Adim({ no, baslik, children }: { no: number; baslik: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <h2 className="text-lg font-semibold text-ink">
        {no}. {baslik}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

export default async function Page() {
  await requireMember();

  return (
    <div className="space-y-8">
      <Link href="/kilavuzlar#kilavuzlar" className="text-sm font-medium text-link hover:underline">
        ← Kılavuzlar
      </Link>

      <SayfaBasligi
        baslik="Lisans öğrencileri: Eduline bilgisayarı"
        aciklama="Okul bilgisayarına bağlanma ve hesap çalıştırma."
      />

      <Uyari tone="uyari" baslik="Kılavuz yarım">
        Okulda sunucuya bakılınca tamamlanacak. Henüz doğrulanmamış yerler <strong>Doğrulanacak</strong> diye işaretli. O
        yerlerdeki komutları körlemesine çalıştırma, önce grupta sor.
      </Uyari>

      <Adim no={1} baslik="Bağlanma bilgisi">
        <p>
          Adres <Kod>{ADRES}</Kod>, kullanıcı adı <Kod>{KULLANICI}</Kod>. Şifreyi grup yöneticisinden iste, buraya yazılmaz.
        </p>
        <Uyari tone="bilgi" baslik="Ağ">
          Bağlantı reddedilirse okul ağında ya da okulun VPN&apos;inde olduğundan emin ol.
        </Uyari>
      </Adim>

      <Adim no={2} baslik="Bağlan">
        <p>
          Mac ve Linux&apos;ta Terminal&apos;i, Windows&apos;ta PowerShell&apos;i aç ve şunu yapıştır:
        </p>
        <CodeBlock code={`ssh ${KULLANICI}@${ADRES}`} />
        <p>
          İlk seferde &quot;continue connecting?&quot; diye sorarsa <Kod>yes</Kod> yaz. Şifre yazarken ekranda hiçbir şey
          görünmez, normaldir. Yazıp Enter&apos;a bas.
        </p>
      </Adim>

      <Adim no={3} baslik="Kendi kullanıcın ve klasörün">
        <p>
          Her lisans öğrencisi için ayrı bir kullanıcı açılacak. Kullanıcı adını ve ilk şifreyi grup yöneticisinden al. Adın
          gelince yukarıdaki <Kod>{KULLANICI}</Kod> yerine onu yaz. Şifre buraya yazılmaz.
        </p>
        <Uyari tone="uyari" baslik="Doğrulanacak">
          Kullanıcı adları, şifreyi nasıl değiştireceğin ve ana dizinin yolu (<Kod>pwd</Kod> ile bakılacak).
        </Uyari>
        <p>Başkasının klasörüne girme, dosyasına dokunma. Kendi klasörünü aç:</p>
        <CodeBlock code={'mkdir ad_soyad\ncd ad_soyad\npwd'} />
        <p>
          <Kod>ad_soyad</Kod> yerine kendi adını yaz, Türkçe harf ve boşluk kullanma. Her hesap için ayrı alt klasör aç, örneğin{' '}
          <Kod>malzeme/relax</Kod>, <Kod>malzeme/bant</Kod>. Bir klasörde tek hesap olsun.
        </p>
      </Adim>

      <Adim no={4} baslik="Hesabı hazırla">
        <p>
          Hesap klasöründe dört giriş dosyası olur: <Kod>INCAR</Kod>, <Kod>POSCAR</Kod>, <Kod>KPOINTS</Kod>, <Kod>POTCAR</Kod>.
          Ne olduklarını ve nasıl yazılacağını{' '}
          <Link href="/kilavuzlar#giris" className="text-link underline">
            Giriş dosyaları
          </Link>{' '}
          sekmesinde anlattık. Her hesap türünün INCAR&apos;ı{' '}
          <Link href="/kilavuzlar/incar" className="text-link underline">
            INCAR sayfalarında
          </Link>
          .
        </p>
        <p>Dosyaları kendi bilgisayarında hazırlayıp sunucuya gönder (bir sonraki adım) ya da sunucuda yaz.</p>
      </Adim>

      <Adim no={5} baslik="Dosya gönder ve al">
        <p>Kendi bilgisayarında yeni bir Terminal aç (sunucuya bağlı olanı değil):</p>
        <CodeBlock
          code={
            `scp dosya.txt ${KULLANICI}@${ADRES}:~/ad_soyad/\n` +
            `scp ${KULLANICI}@${ADRES}:~/ad_soyad/sonuc.txt .`
          }
        />
        <p>İlk komut dosyayı sunucuya yollar, ikincisi sunucudan bulunduğun klasöre indirir.</p>
      </Adim>

      <Adim no={6} baslik="Hesabı çalıştır">
        <p>Sıra şöyle olacak:</p>
        <ol className="list-decimal space-y-2 pl-5 marker:text-ink-3">
          <li>
            İki boyutlu (2B) yapıda önce <Kod>walk_z</Kod> ile relax yap. Bu betik c eksenini (vakum yönü) sabit tutar.
          </li>
          <li>
            Kalan hesapların hepsini (SC, bant, DOS, optik) <Kod>walk_std</Kod> ile çalıştır.
          </li>
        </ol>
        <Uyari tone="bilgi" baslik="Eduline'da eski VASP var">
          Eduline&apos;daki VASP eski bir sürüm. INCAR&apos;a <Kod>LATTICE_CONSTRAINTS</Kod> yazma, c eksenini{' '}
          <Kod>walk_z</Kod> sabitler. Fonon hesabında <Kod>walk_z</Kod> kullanılmaz, onu <Kod>walk_std</Kod> ile çalıştır.
        </Uyari>
        <Uyari tone="uyari" baslik="Doğrulanacak">
          Sunucuda kuyruk sistemi var mı, <Kod>walk_z</Kod> ve <Kod>walk_std</Kod> betikleri nerede duruyor, kaç çekirdek
          kullanılacak ve işi hangi komutla başlatacağız (<Kod>sbatch</Kod> mı, başka bir şey mi). Okulda bakılınca buraya
          gerçek komut yazılacak.
        </Uyari>
        <p>
          Betiği hesap klasörüne kopyalarsın, klasörün içinde başlatırsın. Birden çok iş aynı anda çalışacağı için ne
          başlattığını yaz, bir iş bitmeden aynı klasörde ikincisini başlatma.
        </p>
      </Adim>

      <Adim no={7} baslik="Sonuç nerede">
        <p>
          Sonuç dosyaları hesabı çalıştırdığın klasörde olur. <Kod>OUTCAR</Kod> hesabın ayrıntılı çıktısıdır,{' '}
          <Kod>CONTCAR</Kod> relax sonunda yapının son halidir. Sonraki hesaba başlarken CONTCAR&apos;ı yeni klasöre{' '}
          <Kod>POSCAR</Kod> adıyla kopyalarsın.
        </p>
        <CodeBlock code={'ls\ncp CONTCAR ../bant/POSCAR'} />
        <p>İndirmek için 5. adımdaki ikinci <Kod>scp</Kod> komutunu kullan.</p>
        <Uyari tone="uyari" baslik="Doğrulanacak">
          İşin bitip bitmediğine nereden bakılacağı.
        </Uyari>
      </Adim>

      <Adim no={8} baslik="İşine yarayacak komutlar">
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[22rem] text-sm">
            <tbody className="divide-y divide-line">
              {[
                ['ls', 'klasördeki dosyaları göster'],
                ['cd klasor', 'klasöre gir (geri çıkmak: cd ..)'],
                ['nproc', 'çekirdek sayısı'],
                ['free -h', 'boş bellek'],
                ['top', 'çalışan işler (çıkmak: q)'],
                ['exit', 'bağlantıyı kapat'],
              ].map(([komut, anlam]) => (
                <tr key={komut}>
                  <td className="px-3 py-2 font-mono font-semibold text-ink">{komut}</td>
                  <td className="px-3 py-2">{anlam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Adim>

      <Adim no={9} baslik="Takılırsan">
        <p>
          Ekrandaki hata mesajını kopyalayıp grupta sor. <Kod>Permission denied</Kod> şifrenin yanlış olduğunu, bağlantı hiç
          açılmıyorsa ağ sorununu gösterir.
        </p>
      </Adim>
    </div>
  );
}
