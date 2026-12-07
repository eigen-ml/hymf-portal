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
        <p>
          Ana klasörünü grup yöneticisi senin için açar, adını sana söyler. Girişten sonra o klasöre geç ve nerede olduğuna
          bak. Başkasının klasörüne girme, dosyasına dokunma.
        </p>
        <CodeBlock code={'cd ad_soyad\npwd'} />
        <p>
          <Kod>ad_soyad</Kod> yerine sana verilen klasör adını yaz. Her hesap için bunun içinde ayrı alt klasör aç, örneğin{' '}
          <Kod>mkdir -p grafen/relax</Kod>. Bir klasörde tek hesap olsun.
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
        <p className="pt-2 font-semibold text-ink">Örnek: grafen relax</p>
        <p>Dört dosya da aynı klasörde durur. İlk üçü:</p>
        <CodeBlock
          code={`# INCAR
System = Graphene
PREC = Normal
ISTART = 0
ICHARG = 2
ISPIN = 1
ENCUT = 500
EDIFF = 1E-06
EDIFFG = -0.01
ISIF = 3
IBRION = 2
NSW = 200
POTIM = .1
LREAL = .FALSE.
LWAVE = .FALSE.
ISMEAR = 0
LCHARG = .FALSE.`}
        />
        <CodeBlock
          code={`# POSCAR
Graphene
1.0
        2.4600000381         0.0000000000         0.0000000000
        1.2300000191         2.1304225263         0.0000000000
        0.0000000000         0.0000000000        15.0000000000
    C
    2
Direct
     0.000000000         0.000000000         0.500000000
     0.333332986         0.333333343         0.500000000`}
        />
        <CodeBlock
          code={`# KPOINTS
K-points
 0
Gamma
 16 16 1
 0. 0. 0.`}
        />
        <p>
          Dördüncüsü <Kod>POTCAR</Kod>. Karbon için <Kod>pseudoPOT/PP_GGA/C/POTCAR</Kod> dosyasıdır, ilk satırı{' '}
          <Kod>PAW_PBE C 08Apr2002</Kod> olur. Kılavuzlar sayfasında Dosyalar sekmesindeki{' '}
          <Link href="/kilavuzlar#dosyalar" className="text-link underline">
            POTCAR bölümünden
          </Link>{' '}
          indirirsin.
        </p>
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
        <p>
          İşler <Kod>sbatch</Kod> ile kuyruğa verilir. Betik hesap klasörüne konur ve klasörün içinde başlatılır. Grafen için{' '}
          <Kod>walk_z</Kod>:
        </p>
        <CodeBlock
          code={`#!/bin/bash
#
#SBATCH --cluster=xcat
#SBATCH --partition=research
#SBATCH --account=research
#SBATCH --job-name=grafen
#SBATCH --nodes 1
#SBATCH --ntasks 8
#SBATCH -w cn2

#SBATCH --output=slurm-%j.out
#SBATCH --error=slurm-%j.err

ulimit -s unlimited
ulimit -l unlimited
ulimit -m unlimited

source /opt/intel/compilers_and_libraries_2017/linux/bin/compilervars.sh intel64
source /opt/intel/compilers_and_libraries_2017.5.239/linux/mpi/intel64/bin/mpivars.sh

time mpirun /opt/vasp_z/bin/vasp_std`}
        />
        <p>
          <Kod>-w cn2</Kod> satırı işin hangi düğümde çalışacağını belirler (cn2, cn3 gibi). Hangisini yazacağını yönetici
          gösterecek. <Kod>--job-name</Kod> satırına kendi hesabının adını yaz. <Kod>walk_std</Kod> aynı betiktir, yalnız son
          satırdaki VASP yolu farklıdır. Hesabı kuyruğa vermek için:
        </p>
        <CodeBlock code="sbatch walk_z" />
        <p>
          Birden çok iş aynı anda çalışacağı için bir iş bitmeden aynı klasörde ikincisini başlatma. İş çalışınca klasörde{' '}
          <Kod>slurm-NUMARA.out</Kod> ve <Kod>slurm-NUMARA.err</Kod> dosyaları oluşur.
        </p>
        <Uyari tone="uyari" baslik="Doğrulanacak">
          Betiğin sunucuda nerede durduğu, Eduline&apos;da kaç çekirdek kullanılacağı ve <Kod>walk_std</Kod>&apos;daki VASP yolu.
          Betik eski hesap klasörlerinden alındı, Eduline&apos;da denenmedi.
        </Uyari>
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
