'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Cpu, FileCode, FolderDown, Send } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import Link from 'next/link';
import { AcilirBolum, Uyari } from '@/components/ui';
import { GirisDosyalari } from './GirisDosyalari';
import { KullaniciAdiSaglayici } from './KullaniciAdi';
import { TrubaBaglanti } from './TrubaBaglanti';

const SEKMELER = [
  { id: 'kurulum', ad: 'Kurulum', Ikon: Cpu },
  { id: 'giris', ad: 'Giriş dosyaları', Ikon: FileCode },
  { id: 'kilavuzlar', ad: 'Hesap kılavuzları', Ikon: BookOpen },
  { id: 'dosyalar', ad: 'Dosyalar', Ikon: FolderDown },
] as const;

type SekmeId = (typeof SEKMELER)[number]['id'];

// Kurulum sekmesi TRUBA kurulumudur (hesap, VPN, VASP, Si testi); lisans öğrencisi TRUBA kullanmadığı için görmez.
const LISANS_SEKMELERI = SEKMELER.filter((s) => s.id !== 'kurulum');

// Yeni gelenin sırası. hedef bir sekme ya da Kurulum'daki bir başlık (#walk-std).
type YolAdimi = { ad: string; ne: string; hedef: string; Ikon: typeof Cpu };
const YOL: YolAdimi[] = [
  { ad: 'Kurulum', ne: "TRUBA hesabı, VPN, VASP ve Si testi", hedef: 'kurulum', Ikon: Cpu },
  { ad: 'Giriş dosyaları', ne: 'POSCAR, POTCAR, KPOINTS, INCAR: elle', hedef: 'giris', Ikon: FileCode },
  { ad: 'İlk hesap', ne: 'walk_std ile gönder, sonucu izle', hedef: 'walk-std', Ikon: Send },
  { ad: 'Hesap kılavuzları', ne: 'Bant, DOS, fonon, optik, Bader', hedef: 'kilavuzlar', Ikon: BookOpen },
];

// Lisans öğrencileri yalnız Eduline kullanır, TRUBA onlara gösterilmez. hedef / ile başlarsa ayrı sayfadır.
const YOL_LISANS: YolAdimi[] = [
  { ad: 'Eduline', ne: 'Bağlan, kendi klasörünü aç', hedef: '/kilavuzlar/eduline', Ikon: Cpu },
  { ad: 'Giriş dosyaları', ne: 'POSCAR, POTCAR, KPOINTS, INCAR: elle', hedef: 'giris', Ikon: FileCode },
  { ad: 'İlk hesap', ne: 'Relax, strain, yakınsama walk_z ile', hedef: '/kilavuzlar/eduline#calistir', Ikon: Send },
  { ad: 'Hesap kılavuzları', ne: 'Bant, DOS, fonon, optik, Bader', hedef: 'kilavuzlar', Ikon: BookOpen },
];

function EdulineNotu({ children }: { children: React.ReactNode }) {
  return (
    <Uyari tone="bilgi" baslik="Eduline'da">
      {children}
    </Uyari>
  );
}

// Açık sekme adresteki #'den okunur: /kilavuzlar#dosyalar doğru sekmeyi açar. Başka sekmedeyken kurulumdaki bir
// başlığa (#adim-gonder, #walk-std) giden bağlantı önce Kurulum sekmesine geçer, sonra o başlığa kayar.
export function GenelNotlar({
  vaspPaketUrl,
  kilavuzlar,
  dosyalar,
  baslangicSekmesi,
  nedir,
  vaspNedir,
  lisans = false,
}: {
  vaspPaketUrl?: string;
  /** Adreste # yoksa ilk açılan sekme (ör. lisans öğrencisi için Hesap kılavuzları). */
  baslangicSekmesi?: 'kurulum' | 'giris' | 'kilavuzlar' | 'dosyalar';
  kilavuzlar: React.ReactNode;
  /** "VASP nedir" ve "TRUBA nedir", Kurulum sekmesinin başında. */
  nedir?: React.ReactNode;
  /** Lisans öğrencisi için "VASP nedir", Giriş dosyaları sekmesinin başında. */
  vaspNedir?: React.ReactNode;
  dosyalar: React.ReactNode;
  /** Lisans öğrencisi: yalnız Eduline. Kurulum sekmesi (TRUBA) yok, yol haritası ve örnekler Eduline'a göre. */
  lisans?: boolean;
}) {
  const yol = lisans ? YOL_LISANS : YOL;
  const sekmeler = lisans ? LISANS_SEKMELERI : SEKMELER;
  const ilkSekme: SekmeId = baslangicSekmesi ?? (lisans ? 'kilavuzlar' : 'kurulum');
  const [activeTab, setActiveTab] = useState<SekmeId>(ilkSekme);
  const hedef = useRef<string | null>(null);

  useEffect(() => {
    const adrestenAc = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (!h) return;
      const sekme = sekmeler.find((s) => s.id === (h === 'vasp' ? 'giris' : h));
      if (sekme) setActiveTab(sekme.id);
      else if (!lisans && !document.getElementById(h)) {
        hedef.current = h;
        setActiveTab('kurulum');
      }
    };
    adrestenAc();
    window.addEventListener('hashchange', adrestenAc);
    return () => window.removeEventListener('hashchange', adrestenAc);
  }, [sekmeler, lisans]);

  // Kurulum içeriği bir kare sonra çizilebilir; başlık görünene kadar birkaç kare dene.
  useEffect(() => {
    const id = hedef.current;
    if (!id) return;
    hedef.current = null;
    let kare = 0;
    let istek = 0;
    const kaydir = () => {
      const el = document.getElementById(id);
      if (el) {
        // Hedef kapalı bir açılır bölümdeyse (ya da kendisi öyleyse) önce aç.
        for (let d = el.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
        el.scrollIntoView();
      }
      else if (++kare < 30) istek = requestAnimationFrame(kaydir);
    };
    kaydir();
    return () => cancelAnimationFrame(istek);
  }, [activeTab]);

  const sekmeAc = (id: SekmeId) => {
    setActiveTab(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="space-y-8">
      <nav aria-label="Nereden başlamalı" className="space-y-3">
        <p className="text-sm font-semibold text-ink">Yeni geldiysen bu sırayla git</p>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {yol.map(({ ad, ne, hedef, Ikon }, i) => (
            <li key={hedef}>
              <a
                href={hedef.startsWith('/') ? hedef : `#${hedef}`}
                className="flex h-full items-start gap-3 rounded-lg border border-line bg-surface p-4 transition hover:border-primary"
              >
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-semibold text-ink">
                    <Ikon className="size-4 text-ink-3" aria-hidden="true" />
                    {ad}
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-2">{ne}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div role="tablist" aria-label="Bölümler" className="flex flex-wrap gap-2 border-b border-line pb-2">
        {sekmeler.map(({ id, ad, Ikon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => sekmeAc(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition cursor-pointer ${
              activeTab === id
                ? 'bg-primary text-on-primary'
                : 'bg-sunken text-ink-2 hover:bg-sunken border border-line'
            }`}
          >
            <Ikon className="w-4 h-4" />
            <span>{ad}</span>
          </button>
        ))}
      </div>

      {activeTab === 'kurulum' && !lisans && (
        <div className="space-y-8">
          {nedir}
          <KullaniciAdiSaglayici>
            <TrubaBaglanti vaspPaketUrl={vaspPaketUrl} />
          </KullaniciAdiSaglayici>
        </div>
      )}

      {activeTab === 'kilavuzlar' && kilavuzlar}

      {activeTab === 'dosyalar' && dosyalar}

      {activeTab === 'giris' && (
        <div className="space-y-6">
          {lisans && vaspNedir}
          <GirisDosyalari lisans={lisans} />

          {/* Sıra Rabia Hoca'nın grup için önerdiği yöntem (Ekim 2026). ISIF anlamları ve Pulay stresi notu VASP Wiki'nin
              ISIF ve Pulay stress sayfalarından (30 Eki 2026). */}
          <AcilirBolum baslik="Relax sırası" ozet="ISIF = 3, sonra ISIF = 2. Örnek INCAR ve ikinci adımın komutları">
            <p className="text-sm text-ink-2 leading-relaxed">
              Hocanın önerdiği sıra: önce <strong>ISIF = 3</strong> ile relax, sonra onun <strong>CONTCAR</strong>&apos;ıyla{' '}
              <strong>ISIF = 2</strong> ile ikinci bir relax. İki adımı da elle, ayrı klasörlerde gönder.
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-2 leading-relaxed marker:text-ink-3">
              <li>
                <strong className="text-ink">ISIF = 3:</strong> atom konumları, hücre şekli ve hücre hacmi birlikte gevşer.
                Aşağıdaki örnek INCAR bu adım için.
              </li>
              <li>
                <strong className="text-ink">ISIF = 2:</strong> hücre sabit kalır, yalnız atom konumları gevşer. Başlangıç
                yapısı birinci adımın <strong>CONTCAR</strong>&apos;ı; INCAR, KPOINTS ve POTCAR aynı, yalnız ISIF satırı
                değişir.
              </li>
            </ol>
            <CodeBlock
              title={`Örnek INCAR, ISIF = 3 (genel örnek, grubun standardı değil${lisans ? '; vakumu walk_z sabitler' : ''})`}
              language="text"
              code={`# Örnek geometri optimizasyonu INCAR'ı
SYSTEM = MoS2_relax

# Elektronik Rahatlama
ENCUT  = 520       # Düzlem dalga kesme enerjisi (eV)
PREC   = Accurate  # Hassasiyet derecesi
EDIFF  = 1E-6      # SCF yakınsama toleransı
NELM   = 100       # Maksimum SCF adım sayısı
ISMEAR = 0         # Gaussian smearing (yarıiletken ve yalıtkanlar için)
SIGMA  = 0.05

# İyonik Rahatlama
IBRION = 2         # Eşlenik gradyan algoritması
ISIF   = 3         # Hücre hacmi ve iyonik pozisyonlar birlikte gevşetilir
${lisans ? '' : 'LATTICE_CONSTRAINTS = .TRUE. .TRUE. .FALSE.   # 2B: a ve b gevşer, c (vakum) sabit\n'}NSW   = 200       # Maksimum iyonik adım sayısı
EDIFFG = -0.01     # İyonik kuvvet yakınsama kriteri (-0.01 eV/Angstrom)

# Performans ve Paralelleştirme
NCORE  = 4         # Bir bandı paylaşan çekirdek sayısı; performansa göre ayarlayın
LREAL  = Auto      # Gerçek uzay projeksiyonu
LWAVE  = .FALSE.   # WAVECAR çıktısını disk tasarrufu için kapat
LCHARG = .TRUE.    # CHGCAR çıktısını al`}
            />
            <p className="text-sm text-ink-2 leading-relaxed">
              Birinci adım bittikten sonra, onun klasöründe (örnekte <code className="font-mono">yeni_hesap</code>):
            </p>
            <CodeBlock
              title={lisans ? 'İkinci adımı hazırla (Eduline)' : 'İkinci adımı hazırla (TRUBA)'}
              language="bash"
              code={`mkdir ../yeni_hesap_isif2
cp INCAR KPOINTS POTCAR ${lisans ? 'walk_z' : 'walk_std'} ../yeni_hesap_isif2/
cp CONTCAR ../yeni_hesap_isif2/POSCAR
cd ../yeni_hesap_isif2
sed -i -e 's/^\\( *ISIF *= *\\)3/\\12/'${lisans ? '' : " -e '/^ *LATTICE_CONSTRAINTS/d'"} INCAR
grep -E '${lisans ? 'ISIF' : 'ISIF|LATTICE'}' INCAR`}
            />
            <p className="text-sm text-ink-2 leading-relaxed">
              Son komut yalnız <code className="font-mono">ISIF   = 2</code> satırını göstermeli.
              {lisans ? (
                <>
                  {' '}Sonra aynı klasörde <code className="font-mono">sbatch walk_z</code>. Relax&apos;ın iki adımı da{' '}
                  <code className="font-mono">walk_z</code> ile gider.
                </>
              ) : (
                <>
                  {' '}LATTICE_CONSTRAINTS satırı silinir, ISIF = 2&apos;de hücre zaten sabit. Sonra aynı klasörde{' '}
                  <code className="font-mono">sbatch walk_std</code>.
                </>
              )}
            </p>
            {lisans ? (
              <p className="text-sm text-ink-2 leading-relaxed">
                Relax&apos;ta vakum her zaman sabit kalır. Eduline&apos;daki VASP 5.4.1&apos;de{' '}
                <code className="font-mono">LATTICE_CONSTRAINTS</code> yok, INCAR&apos;a yazma. c eksenini{' '}
                <code className="font-mono">walk_z</code> sabitler. Ayrıntı{' '}
                <Link href="/kilavuzlar/eduline#calistir" className="text-link underline">
                  Eduline sayfasında
                </Link>
                .
              </p>
            ) : (
            <EdulineNotu>
              Relax&apos;ta vakum her zaman sabit kalır. Eduline&apos;daki VASP 5.4.1, <code className="font-mono">LATTICE_CONSTRAINTS</code>{' '}
              orada yok, INCAR&apos;a yazma. c eksenini <code className="font-mono">walk_z</code> sabitler. Relax&apos;ın iki adımını
              da <code className="font-mono">sbatch walk_z</code> ile gönder, yukarıdaki komutta <code className="font-mono">walk_std</code>{' '}
              yerine <code className="font-mono">walk_z</code> kopyala. Ayrıntı{' '}
              <Link href="/kilavuzlar/eduline#calistir" className="text-link underline">
                Eduline sayfasında
              </Link>
              .
            </EdulineNotu>
            )}
            <p className="text-sm text-ink-3 leading-relaxed">
              Hücre değişince VASP&apos;ın düzlem dalga tabanı hesap boyunca ilk hücreye göre kalır (Pulay stresi); hesabı yeni
              hücreyle baştan başlatmak tabanı yeniler. Kaynak:{' '}
              <a href="https://www.vasp.at/wiki/index.php/ISIF" target="_blank" rel="noopener noreferrer" className="text-link underline">VASP Wiki ISIF</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/Pulay_stress" target="_blank" rel="noopener noreferrer" className="text-link underline">Pulay stress</a>.
            </p>
          </AcilirBolum>

          {/* LATTICE_CONSTRAINTS ve Selective dynamics notları VASP Wiki'nin aynı adlı sayfalarından (8 Kas 2026). Vakum
              kademesi Yeşim Hoca'nın önerisi (30, olmazsa 20 Å). 25 Å'u Ata ara adım olarak ekledi. */}
          {lisans ? (
          <AcilirBolum baslik="2B yapıda vakum" ozet="c eksenini walk_z sabitler, vakum 30, olmazsa 25, 20 Å">
            <p className="text-sm text-ink-2 leading-relaxed">
              ISIF = 3 hücrenin üç eksenini de gevşetir. 2B yapıda bu c eksenini de kapsar, vakum çöker ya da şişer.
              Eduline&apos;da bunu <code className="font-mono">walk_z</code> önler: c eksenini (vakum yönü) sabit tutar. Bu yüzden
              relax&apos;ın iki adımını da <code className="font-mono">sbatch walk_z</code> ile gönderirsin.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">INCAR&apos;a LATTICE_CONSTRAINTS yazma:</strong> Eduline&apos;daki VASP 5.4.1&apos;de bu etiket yok.
              Vakumu sabitleyen etiket değil, <code className="font-mono">walk_z</code>&apos;nin çalıştırdığı VASP&apos;tır (c eksenini sabit
              tutacak biçimde derlenmiş, <code className="font-mono">/opt/vasp_z</code>).
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Karıştırma:</strong> POSCAR&apos;daki <code className="font-mono">Selective dynamics</code>{' '}
              ve atom başına <code className="font-mono">T T F</code> atomları sabitler, hücreyi değil. Vakumu korumaz. Relax&apos;ta
              atomlar serbest kalsın, POSCAR&apos;a Selective dynamics yazma.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Vakum kademesi:</strong> c = 30 Å ile başla. Relax&apos;ta metal–anyon bağı koparsa
              aynı başlangıç yapısını c = 25 Å ile baştan gönder, o da olmazsa 20 Å. 30 ve 20 Å Yeşim Hoca&apos;nın önerisi,
              25 Å&apos;u garanti olsun diye arada biz deniyoruz.
            </p>
            <p className="text-sm text-ink-3 leading-relaxed">
              Kaynak:{' '}
              <a href="https://www.vasp.at/wiki/index.php/Selective_dynamics" target="_blank" rel="noopener noreferrer" className="text-link underline">VASP Wiki Selective dynamics</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/ISIF" target="_blank" rel="noopener noreferrer" className="text-link underline">ISIF</a>.
            </p>
          </AcilirBolum>
          ) : (
          <AcilirBolum baslik="2B yapıda vakum" ozet="c eksenini sabit tut, vakum 30, olmazsa 25, 20 Å">
            <p className="text-sm text-ink-2 leading-relaxed">
              ISIF = 3 hücrenin üç eksenini de gevşetir. 2B yapıda bu c eksenini de kapsar, vakum çöker ya da şişer. Bunu
              önlemek için INCAR&apos;a şu satır eklenir (yukarıdaki örnekte var):
            </p>
            <CodeBlock title="INCAR satırı" language="text" code={`LATTICE_CONSTRAINTS = .TRUE. .TRUE. .FALSE.`} />
            <p className="text-sm text-ink-2 leading-relaxed">
              Sıra a, b, c. <code className="font-mono">.FALSE.</code> olan eksen sabit kalır. Burada a ve b gevşer, c
              (vakum) aynı kalır. 3B (bulk) yapıda bu satırı sil. Relax ile birlikte VASP 6.4.3&apos;ten beri var,
              6.5.0&apos;dan eski sürümlerde bilinen bir hatası var. TRUBA&apos;da grubun kurduğu sürüm 6.6.0.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Karıştırma:</strong> POSCAR&apos;daki <code className="font-mono">Selective dynamics</code>{' '}
              ve atom başına <code className="font-mono">T T F</code> atomları sabitler, hücreyi değil. Vakumu korumaz. Relax&apos;ta
              atomlar serbest kalsın, POSCAR&apos;a Selective dynamics yazma.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Eski yol, vasp_z:</strong> bu etiket gelmeden önce c&apos;yi sabitlemek için VASP&apos;ın
              kaynak kodu değiştirilip ayrı derlenirdi. TRUBA&apos;da 6.6.0 var, vasp_z gerekmez. Eduline&apos;da VASP 5.4.1 var, orada
              vakumu bu yolla derlenmiş <code className="font-mono">/opt/vasp_z</code> sabitler, onu da <code className="font-mono">walk_z</code>{' '}
              çalıştırır.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Vakum kademesi:</strong> c = 30 Å ile başla. Relax&apos;ta metal–anyon bağı koparsa
              aynı başlangıç yapısını c = 25 Å ile baştan gönder, o da olmazsa 20 Å. 30 ve 20 Å Yeşim Hoca&apos;nın önerisi,
              25 Å&apos;u garanti olsun diye arada biz deniyoruz.
            </p>
            <p className="text-sm text-ink-3 leading-relaxed">
              Kaynak:{' '}
              <a href="https://www.vasp.at/wiki/index.php/LATTICE_CONSTRAINTS" target="_blank" rel="noopener noreferrer" className="text-link underline">VASP Wiki LATTICE_CONSTRAINTS</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/Selective_dynamics" target="_blank" rel="noopener noreferrer" className="text-link underline">Selective dynamics</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/ISIF" target="_blank" rel="noopener noreferrer" className="text-link underline">ISIF</a>.
            </p>
          </AcilirBolum>
          )}

          {/* Program seçimi VASP Wiki "Setting up an electronic minimization" sayfasından, SOC maliyeti LSORBIT, kolinear
              spin ISPIN sayfasından (8 Kas 2026). Manyetik düzen sırası grubun çalışma yolu. */}
          {!lisans && (
          <AcilirBolum baslik="vasp_std, vasp_gam, vasp_ncl" ozet="Hangi hesap hangi programla">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="py-2 pr-6 align-top font-mono text-ink">vasp_std</td>
                    <td className="py-2 align-top text-ink-2">
                      Normal sürüm. Kolinear manyetizma (<code className="font-mono">ISPIN = 2</code>, FM ve AFM) da bununla.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-6 align-top font-mono text-ink">vasp_gam</td>
                    <td className="py-2 align-top text-ink-2">
                      Yalnız Γ noktası. KPOINTS&apos;te tek nokta Γ ise kullanılır, büyük süper hücrede std&apos;den hızlı.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-6 align-top font-mono text-ink">vasp_ncl</td>
                    <td className="py-2 align-top text-ink-2">
                      Kolinear olmayan spin ve spin-yörünge (<code className="font-mono">LSORBIT</code>). Manyetik anizotropi
                      için. Küçük hücrede bile çok uzun sürebilir.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-ink-2 leading-relaxed">
              Relax, manyetik düzen karşılaştırması ve fonon <code className="font-mono">vasp_std</code> ile yapılır.
            </p>
            <p className="text-sm text-ink-2 leading-relaxed">
              <strong className="text-ink">Manyetik düzen:</strong> relax sonrası NM, FM ve AFM enerjileri karşılaştırılır. AFM
              kazanırsa ISIF = 3 ve ISIF = 2 adımları o düzenin <code className="font-mono">MAGMOM</code>&apos;uyla tekrarlanır.
              Fonon temel düzende, <code className="font-mono">vasp_std</code> ile.
            </p>
            <p className="text-sm text-ink-3 leading-relaxed">
              Kaynak:{' '}
              <a href="https://www.vasp.at/wiki/index.php/Setting_up_an_electronic_minimization" target="_blank" rel="noopener noreferrer" className="text-link underline">VASP Wiki, program seçimi</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/ISPIN" target="_blank" rel="noopener noreferrer" className="text-link underline">ISPIN</a>,{' '}
              <a href="https://www.vasp.at/wiki/index.php/LSORBIT" target="_blank" rel="noopener noreferrer" className="text-link underline">LSORBIT</a>.
            </p>
          </AcilirBolum>
          )}
        </div>
      )}

    </div>
  );
}
