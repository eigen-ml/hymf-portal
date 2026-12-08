import Link from 'next/link';
import { requireMember } from '@/lib/auth/dal';
import { CodeBlock } from '@/components/CodeBlock';
import { AcilirBolum, HashAc, SayfaBasligi, Uyari } from '@/components/ui';

// Sunucu adresi ve kullanıcı adı Ata'dan (7 Ara 2026). Şifre sayfada yok, grup yöneticisinden alınır.
// Sunucu bilgisi Ata'nın 8 Ara 2026'da çalıştırdığı komutlardan: CentOS 7, Slurm (research: cn3-7, academic: cn1-7),
// ~/walk_std VASP 5.4.1 (/opt/vasp/vasp.5.4.1), ~/walk_z /opt/vasp_z, ~/pseudoPOT, kişi klasörleri ~ altında (abozturk gibi).
const ADRES = '80.251.38.156';
const KULLANICI = 'user2';

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

function Adim({
  no,
  baslik,
  ozet,
  id,
  acik,
  children,
}: {
  no: number;
  baslik: string;
  ozet?: string;
  id?: string;
  acik?: boolean;
  children: React.ReactNode;
}) {
  return (
    <AcilirBolum id={id} baslik={`${no}. ${baslik}`} ozet={ozet} acik={acik}>
      {children}
    </AcilirBolum>
  );
}

export default async function Page() {
  const ben = await requireMember();
  const lisans = ben.kadro === 'lisans';

  return (
    <div className="space-y-4">
      <HashAc />
      <Link href="/kilavuzlar#kilavuzlar" className="text-sm font-medium text-link hover:underline">
        ← Kılavuzlar
      </Link>

      <SayfaBasligi
        baslik="Eduline bilgisayarı"
        aciklama="Okul bilgisayarına bağlanma ve hesap çalıştırma."
      />

      {lisans ? (
        <Uyari tone="bilgi" baslik="Hesaplarını Eduline'da yaparsın">
          Hesaplarını okulun Eduline bilgisayarında yaparsın. Bu sayfa bağlanmayı ve hesap göndermeyi anlatır. Strain ve
          yakınsama ayrı sayfada.
        </Uyari>
      ) : (
        <Uyari tone="bilgi" baslik="Okuldaki bilgisayarlar">
          Eduline, okuldaki bilgisayarlardan oluşan sunucu. TRUBA kurulumu Kılavuzlar sayfasındaki Kurulum sekmesinde, bu
          sayfa yalnız Eduline için.
        </Uyari>
      )}

      <Adim no={1} baslik="Bağlanma bilgisi" ozet="Adres ve kullanıcı adı" acik>
        <p>
          Adres <Kod>{ADRES}</Kod>, kullanıcı adı <Kod>{KULLANICI}</Kod>. Şifreyi grup yöneticisinden iste, buraya yazılmaz.
        </p>
        <Uyari tone="bilgi" baslik="Ağ">
          Bağlantı reddedilirse okul ağında ya da okulun VPN&apos;inde olduğundan emin ol.
        </Uyari>
      </Adim>

      <Adim no={2} baslik="Bağlan" ozet="ssh komutu">
        <p>
          Mac ve Linux&apos;ta Terminal&apos;i, Windows&apos;ta PowerShell&apos;i aç ve şunu yapıştır:
        </p>
        <CodeBlock code={`ssh ${KULLANICI}@${ADRES}`} />
        <p>
          İlk seferde &quot;continue connecting?&quot; diye sorarsa <Kod>yes</Kod> yaz. Şifre yazarken ekranda hiçbir şey
          görünmez, normaldir. Yazıp Enter&apos;a bas.
        </p>
      </Adim>

      <Adim no={3} baslik="Kendi kullanıcın ve klasörün" ozet="Ortak kullanıcı, kendi klasörün">
        <p>
          Herkes aynı kullanıcıyla (<Kod>{KULLANICI}</Kod>) girer. Ana dizinde (<Kod>/home/{KULLANICI}</Kod>) herkesin kendi
          klasörü var. Klasör adı adının baş harfi ve soyadı, örneğin <Kod>abozturk</Kod>. Klasörünü grup yöneticisi açar,
          adını sana söyler. Girişten sonra o klasöre geç ve nerede olduğuna bak.
        </p>
        <Uyari tone="uyari" baslik="Ortak kullanıcı">
          Herkes aynı kullanıcı olduğu için başkasının dosyasını da silebilirsin. Yalnız kendi klasöründe çalış, ana dizindeki
          ortak dosyalara (<Kod>walk_std</Kod>, <Kod>walk_z</Kod>, <Kod>pseudoPOT</Kod>) dokunma, kopyalayıp kullan.
        </Uyari>
        <CodeBlock code={'cd ad_soyad\npwd'} />
        <p>
          <Kod>ad_soyad</Kod> yerine sana verilen klasör adını yaz. Her hesap için bunun içinde ayrı alt klasör aç, örneğin{' '}
          <Kod>mkdir -p grafen/relax</Kod>. Bir klasörde tek hesap olsun.
        </p>
      </Adim>

      <Adim no={4} baslik="Hesabı hazırla" ozet="Dört giriş dosyası, örnek grafen relax">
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
          <Kod>PAW_PBE C 08Apr2002</Kod> olur. <Kod>pseudoPOT</Kod> klasörü sunucuda ana dizinde duruyor, hesap klasöründeyken
          kopyala:
        </p>
        <CodeBlock code="cp ~/pseudoPOT/PP_GGA/C/POTCAR ." />
        <p>
          Birden çok element varsa POTCAR&apos;ları POSCAR&apos;daki sırayla birleştirirsin, komutu{' '}
          <Link href="/kilavuzlar#giris" className="text-link underline">
            Giriş dosyaları
          </Link>{' '}
          sekmesinde.
        </p>
      </Adim>

      <Adim no={5} baslik="Dosya gönder ve al" ozet="scp">
        <p>Kendi bilgisayarında yeni bir Terminal aç (sunucuya bağlı olanı değil):</p>
        <CodeBlock
          code={
            `scp dosya.txt ${KULLANICI}@${ADRES}:~/ad_soyad/\n` +
            `scp ${KULLANICI}@${ADRES}:~/ad_soyad/sonuc.txt .`
          }
        />
        <p>İlk komut dosyayı sunucuya yollar, ikincisi sunucudan bulunduğun klasöre indirir.</p>
      </Adim>

      <Adim no={6} baslik="Hesabı çalıştır" ozet="walk_z ve walk_std, sbatch" id="calistir">
        <p>Sıra şöyle olacak:</p>
        <ol className="list-decimal space-y-2 pl-5 marker:text-ink-3">
          <li>
            İki boyutlu (2B) yapıda relax&apos;ı <Kod>walk_z</Kod> ile yap. Bu betik c eksenini (vakum yönü) sabit tutar.
            Relax&apos;ta vakum her zaman sabit kalır, ISIF = 3 ve ISIF = 2 adımlarının ikisi de <Kod>walk_z</Kod> ile gider.
          </li>
          <li>
            {lisans ? (
              <>
                Strain ve yakınsama (ENCUT, k ağı) hesapları da <Kod>walk_z</Kod> ile gider, ayrıntısı{' '}
                <Link href="/kilavuzlar/yakinsama-strain" className="text-link underline">
                  Yakınsama ve strain sayfasında
                </Link>
                . Kalan hesapların hepsini (SC, bant, DOS, optik) <Kod>walk_std</Kod> ile çalıştır.
              </>
            ) : (
              <>
                Kalan hesapların hepsini (SC, bant, DOS, optik) <Kod>walk_std</Kod> ile çalıştır.
              </>
            )}
          </li>
        </ol>
        <Uyari tone="bilgi" baslik="Eduline'da eski VASP var">
          Eduline&apos;daki VASP eski bir sürüm. INCAR&apos;a <Kod>LATTICE_CONSTRAINTS</Kod> yazma, c eksenini{' '}
          <Kod>walk_z</Kod> sabitler. Fonon hesabında <Kod>walk_z</Kod> kullanılmaz, onu <Kod>walk_std</Kod> ile çalıştır.
        </Uyari>
        <p>
          İşler <Kod>sbatch</Kod> ile kuyruğa verilir. İki betik de sunucuda ana dizinde hazır. Hesap klasörüne kopyala, iş adını
          kendi hesabına göre değiştir:
        </p>
        <CodeBlock
          code={
            'cp ~/walk_z .\n' +
            "sed -i 's/--job-name=.*/--job-name=grafen/' walk_z\n" +
            'sbatch walk_z'
          }
        />
        <p>
          {lisans ? 'Relax, strain ve yakınsama' : 'Relax'} dışındaki hesaplarda aynısını <Kod>walk_std</Kod> ile yap.
        </p>
        <AcilirBolum kucuk baslik="Betiğin içi" ozet="walk_z, yorum satırları çıkarıldı">
        <CodeBlock
          code={`#!/bin/bash
#
#SBATCH --cluster=xcat
#SBATCH --partition=research
#SBATCH --account=research
#SBATCH --job-name=grafen
#SBATCH --nodes 1
#SBATCH --ntasks 8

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
          <Kod>walk_std</Kod> aynı betiktir, yalnız son satırı <Kod>/opt/vasp/vasp.5.4.1/bin/vasp_std</Kod>.{' '}
          <Kod>--partition=research</Kod> işi cn3-cn7 düğümlerinden birine verir. Betiğe <Kod>-w</Kod> ile düğüm adı yazma,
          Slurm boş düğümü kendi seçer.
        </p>
        </AcilirBolum>
        <p>
          Birden çok iş aynı anda çalışacağı için bir iş bitmeden aynı klasörde ikincisini başlatma. İş çalışınca klasörde{' '}
          <Kod>slurm-NUMARA.out</Kod> ve <Kod>slurm-NUMARA.err</Kod> dosyaları oluşur.
        </p>

      </Adim>

      <Adim no={7} baslik="Sonuç nerede" ozet="OUTCAR, CONTCAR, iş durumu">
        <p>
          Sonuç dosyaları hesabı çalıştırdığın klasörde olur. <Kod>OUTCAR</Kod> hesabın ayrıntılı çıktısıdır,{' '}
          <Kod>CONTCAR</Kod> relax sonunda yapının son halidir. Sonraki hesaba başlarken CONTCAR&apos;ı yeni klasöre{' '}
          <Kod>POSCAR</Kod> adıyla kopyalarsın.
        </p>
        <CodeBlock code={'ls\ncp CONTCAR ../bant/POSCAR'} />
        <p>
          İşin durumuna <Kod>squeue</Kod> ile bakılır. Listede görünüyorsa sürüyor, listeden çıktıysa bitmiştir. Bitince{' '}
          <Kod>slurm-NUMARA.err</Kod> dosyasının boş olup olmadığına bak.
        </p>
        <p>İndirmek için 5. adımdaki ikinci <Kod>scp</Kod> komutunu kullan.</p>
      </Adim>

      <Adim no={8} baslik="İşine yarayacak komutlar" ozet="ls, squeue, scancel ve diğerleri">
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[22rem] text-sm">
            <tbody className="divide-y divide-line">
              {[
                ['ls', 'klasördeki dosyaları göster'],
                ['cd klasor', 'klasöre gir (geri çıkmak: cd ..)'],
                ['squeue', 'kuyruktaki ve çalışan işler'],
                ['scancel NUMARA', 'işi durdur (numara squeue listesinde)'],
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
