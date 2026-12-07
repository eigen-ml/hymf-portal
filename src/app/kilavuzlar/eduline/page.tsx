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
        ← Kurulum ve Kılavuzlar
      </Link>

      <SayfaBasligi
        baslik="Lisans öğrencileri: Eduline bilgisayarı"
        aciklama="Eduline'ın lisans öğrencileri için açtığı bilgisayara bağlanmak için kısa kılavuz."
      />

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

      <Adim no={3} baslik="Kendi klasörünü aç">
        <p>Hesap ortaksa herkes kendi klasöründe çalışsın, başkasınınkine dokunma.</p>
        <CodeBlock code={'mkdir ad_soyad\ncd ad_soyad\npwd'} />
        <p>
          <Kod>ad_soyad</Kod> yerine kendi adını yaz, Türkçe harf ve boşluk kullanma.
        </p>
      </Adim>

      <Adim no={4} baslik="Dosya gönder ve al">
        <p>Kendi bilgisayarında yeni bir Terminal aç (sunucuya bağlı olanı değil):</p>
        <CodeBlock
          code={
            `scp dosya.txt ${KULLANICI}@${ADRES}:~/ad_soyad/\n` +
            `scp ${KULLANICI}@${ADRES}:~/ad_soyad/sonuc.txt .`
          }
        />
        <p>İlk komut dosyayı sunucuya yollar, ikincisi sunucudan bulunduğun klasöre indirir.</p>
      </Adim>

      <Adim no={5} baslik="İşine yarayacak komutlar">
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

      <Adim no={6} baslik="Takılırsan">
        <p>
          Ekrandaki hata mesajını kopyalayıp grupta sor. <Kod>Permission denied</Kod> şifrenin yanlış olduğunu, bağlantı hiç
          açılmıyorsa ağ sorununu gösterir.
        </p>
      </Adim>
    </div>
  );
}
