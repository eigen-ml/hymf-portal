import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireMember } from '@/lib/auth/dal';
import { CodeBlock } from '@/components/CodeBlock';
import { AcilirBolum, HashAc, SayfaBasligi, Uyari } from '@/components/ui';

// Bu içerik Ata'nın Eduline'daki grafen hesabından (~/abozturk/graphene) alındı (8 Ara 2026). Şimdilik yalnız Eduline
// kullanan lisans öğrencileri için; TRUBA karşılığı yazılınca yüksek lisans için de eklenir.

function Kod({ children }: { children: React.ReactNode }) {
  return <code className="font-mono break-words">{children}</code>;
}

export default async function Page() {
  const ben = await requireMember();
  if (ben.kadro !== 'lisans') redirect('/kilavuzlar#kilavuzlar');

  return (
    <div className="space-y-4">
      <HashAc />
      <Link href="/kilavuzlar#kilavuzlar" className="text-sm font-medium text-link hover:underline">
        ← Kılavuzlar
      </Link>

      <SayfaBasligi
        baslik="Yakınsama ve strain"
        aciklama="Eduline'da ENCUT ve k ağı yakınsaması, sonra strain hesapları."
      />

      <Uyari tone="bilgi" baslik="Eduline için">
        İkisi de <Kod>walk_z</Kod> ile gider. Betiği kopyalamak ve işi göndermek{' '}
        <Link href="/kilavuzlar/eduline#calistir" className="text-link underline">
          Eduline sayfasında
        </Link>
        . Klasör yapısına Ata&apos;nın grafen hesabından (<Kod>~/abozturk/graphene</Kod>) bakabilirsin.
      </Uyari>

      <AcilirBolum id="yakinsama" baslik="Yakınsama (ENCUT ve k ağı)" ozet="Aynı yapıyı farklı ENCUT ve k ağlarıyla çalıştır" acik>
        <p>
          Aynı yapıyı farklı ENCUT ve k ağlarıyla tek nokta hesabı olarak çalıştırıp toplam enerjileri karşılaştırırsın.
          Grafende ENCUT 500, 600, 700, 800, 900, 1000 ve k ağı 8x8x1&apos;den 32x32x1&apos;e kadar denendi. INCAR&apos;da
          relax satırları kapalı, atomlar ve hücre oynamaz:
        </p>
        <CodeBlock
          title="INCAR (yakınsama, grafen)"
          language="text"
          code={`System = Graphene
PREC = Normal
ISTART = 0
ICHARG = 2
ISPIN = 1
ENCUT = 500
EDIFF = 1E-06
EDIFFG = -0.01
#ISIF = 2
#IBRION = 2
#NSW = 200
POTIM = .1
LREAL = .FALSE.
LWAVE = .FALSE.
ISMEAR = 0
LCHARG = .FALSE.`}
        />
        <p>
          Bir <Kod>convergence</Kod> klasörü aç, içine POSCAR, POTCAR, bu INCAR, KPOINTS ve <Kod>walk_z</Kod>&apos;yi koy. Şu
          döngü her ENCUT ve k ağı için ayrı klasör açar ve işi gönderir:
        </p>
        <CodeBlock
          title="Yakınsama klasörlerini aç ve gönder (Eduline)"
          code={`for k in 8 10 12 14 16 18 24 28 32; do
  for e in 500 600 700 800 900 1000; do
    d=\${k}x\${k}x1/ENCUT\$e
    mkdir -p \$d
    cp INCAR KPOINTS POSCAR POTCAR walk_z \$d
    sed -i "s/^ENCUT.*/ENCUT = \$e/" \$d/INCAR
    sed -i "4s/.*/ \$k \$k 1/" \$d/KPOINTS
    (cd \$d && sbatch walk_z)
  done
done`}
        />
        <Uyari tone="uyari" baslik="54 iş birden">
          Bu döngü 9 k ağı ve 6 ENCUT için 54 iş gönderir. Sunucu ortak, daha az değerle başlamak istersen listeleri kısalt.
          KPOINTS&apos;in 4. satırı k ağı satırı olmalı (Gamma ile yazılmış dosyada öyle).
        </Uyari>
        <p>İşler bitince enerjileri tek listede gör:</p>
        <CodeBlock
          code={`for d in *x*x1/ENCUT*; do echo "$d $(grep 'free  energy' $d/OUTCAR | tail -1 | awk '{print $5}')"; done`}
        />
        <p>
          ENCUT ya da k ağı arttıkça enerji değişimi küçülür. Hangi değeri kullanacağına hocaya sorarak karar ver. Grafende
          sonraki hesaplarda k ağı 16x16x1 kullanıldı.
        </p>

      </AcilirBolum>

      <AcilirBolum id="strain" baslik="Strain" ozet="Relax'tan sonra, a ve b yönünde %-6 ile %+6" acik>
        <p>
          Relax bittikten sonra yapılır. Örgüyü a ve b yönünde %-6 ile %+6 arasında germe ya da sıkıştırma ile 13 hesap
          açılır. Hücre sabit kalır, yalnız atomlar gevşer (ISIF = 2), c ekseni (vakum) <Kod>walk_z</Kod> ile sabit:
        </p>
        <CodeBlock
          title="INCAR (strain, grafen)"
          language="text"
          code={`System = Graphene
PREC = Normal
ISTART = 0
ICHARG = 2
ISPIN = 1
ENCUT = 500
EDIFF = 1E-06
EDIFFG = -0.01
ISIF = 2
IBRION = 2
NSW = 200
POTIM = .1
LREAL = .FALSE.
LWAVE = .FALSE.
ISMEAR = 0
LCHARG = .FALSE.`}
        />
        <p>
          ENCUT ve KPOINTS&apos;te yakınsamada seçtiğin değerleri kullan. Bir <Kod>strain</Kod> klasörü aç, içine bu INCAR,
          KPOINTS, POTCAR, <Kod>walk_z</Kod> ve relax&apos;ın <Kod>CONTCAR</Kod>&apos;ını koy. Şu döngü CONTCAR&apos;daki a ve b
          vektörlerini her oran için büyütüp küçültür, klasörleri açar ve işleri gönderir:
        </p>
        <CodeBlock
          title="Strain klasörlerini aç ve gönder (Eduline)"
          code={`for i in $(seq -6 6); do
  d=strain_$i
  mkdir -p $d
  cp INCAR KPOINTS POTCAR walk_z $d
  awk -v i=$i 'BEGIN{f=1+i/100} NR==3||NR==4{printf "%18.10f %18.10f %18.10f\\n",$1*f,$2*f,$3*f; next}{print}' CONTCAR > $d/POSCAR
  (cd $d && sbatch walk_z)
done`}
        />
        <p>
          <Kod>strain_0</Kod> relax&apos;taki yapının kendisidir. CONTCAR&apos;ın 2. satırı (ölçek) <Kod>1.0</Kod> olmalı,
          döngü yalnız 3. ve 4. satırı (a ve b) değiştirir. İşler bitince enerjileri görmek için:
        </p>
        <CodeBlock
          code={`for d in strain_*; do echo "$d $(grep 'free  energy' $d/OUTCAR | tail -1 | awk '{print $5}')"; done`}
        />
      </AcilirBolum>
    </div>
  );
}
