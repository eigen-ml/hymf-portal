// INCAR sayfalarının verisi. İki kaynak var, ikisi de uydurma değil:
// 1) INCAR metinleri grubun hesap kılavuzlarından (icerik/kilavuzlar/*.pdf) ve GenelNotlar.tsx'teki relax örneğinden,
//    olduğu gibi alındı. Kılavuzlardaki tutarsızlıklar (SYSTEM adı, ENCUT, k ağı) düzeltilmedi, bkz. docs/ata-ya-sorulacaklar.md.
// 2) Varsayılan değerler ve Wiki bağlantıları VASP Wiki'nin etiket sayfalarından (7 Ara 2026'da okundu).
// Varsayılanı sayfadan okunamayan etiket "Doğrulanmadı" yazar. Fizik kararı (ENCUT, k ağı, ISPIN, MAGMOM) burada verilmez.

export const WIKI = 'https://www.vasp.at/wiki/index.php';

export interface EtiketBilgisi {
  /** Türkçe, kısa: etiket ne işe yarar. */
  ne: string;
  /** VASP'ın varsayılanı (Wiki'deki "Default" satırının Türkçesi). */
  varsayilan: string;
  not?: string;
}

const DOGRULANMADI = 'Doğrulanmadı';

export const ETIKETLER: Record<string, EtiketBilgisi> = {
  SYSTEM: { ne: 'Hesaba verilen ad. Yalnız başlıktır, OUTCAR\'a yazılır, hesabı etkilemez.', varsayilan: 'unknown system' },
  ENCUT: { ne: 'Düzlem dalga taban kümesinin kesme enerjisi (eV).', varsayilan: "POTCAR dosyasındaki en büyük ENMAX" },
  PREC: { ne: 'Hesabın duyarlılık (precision) kipi.', varsayilan: 'Normal (VASP 5.x ve sonrası). VASP 4.x\'te Medium.' },
  EDIFF: { ne: 'Elektronik öz-tutarlı döngünün durma ölçütü (eV).', varsayilan: '1E-4' },
  ISMEAR: { ne: 'Kısmi doluluğun nasıl belirleneceği. 0: Gauss, 1 ve üstü: Methfessel-Paxton, -5: Blöchl düzeltmeli tetrahedron.', varsayilan: '1' },
  SIGMA: { ne: 'Yayılmanın (smearing) genişliği (eV).', varsayilan: '0.2' },
  ISPIN: { ne: '1: spin kutuplanması yok, 2: spin kutuplu hesap.', varsayilan: '1' },
  MAGMOM: { ne: 'Her atomun başlangıç manyetik momenti (ISPIN = 2 iken). Atom sırası POSCAR\'daki gibi, "18*0.0 9*3.0" biçimi tekrar demektir.', varsayilan: 'ISPIN = 2 için atom sayısı kadar 1.0 (NIONS*1.0)' },
  ALGO: { ne: 'Elektronik enerjiyi en aza indiren algoritma.', varsayilan: 'Normal' },
  IALGO: { ne: 'Orbitalleri eniyileyen algoritmanın sayısal kodu (ALGO\'nun eski yolu).', varsayilan: 'ALGO verilmemişse 38 (VASP 4.4 ve eskisinde 8)' },
  NBANDS: { ne: 'Hesaba giren toplam orbital (bant) sayısı.', varsayilan: 'Elektron ve atom sayısından hesaplanan formül; spin kutuplu hesapta artırılır, kolinear olmayanda ikiye katlanır' },
  NELM: { ne: 'En çok öz-tutarlı elektronik adım sayısı.', varsayilan: '60' },
  ISTART: { ne: 'WAVECAR dosyasının okunup okunmayacağı. 0: sıfırdan başla, 1: WAVECAR\'dan oku.', varsayilan: 'WAVECAR varsa 1, yoksa 0' },
  ICHARG: { ne: 'Başlangıç yük yoğunluğunun nasıl kurulacağı. 11: CHGCAR\'dan oku ve sabit tut (öz-tutarlı olmayan hesap).', varsayilan: 'ISTART = 0 ise 2, değilse 0' },
  GGA: { ne: 'LDA ya da GGA değiş tokuş-korelasyon fonksiyoneli. PE: PBE.', varsayilan: 'POTCAR dosyasındaki LEXCH\'in belirlediği fonksiyonel (METAGGA ve XC verilmediyse)' },
  NEDOS: { ne: 'DOS ve dielektrik fonksiyon için enerji ızgarasındaki nokta sayısı.', varsayilan: '301' },
  LORBIT: { ne: 'Atom ve lm bazında ayrıştırılmış çıktı (PROCAR, DOSCAR) yazdırır. 11: lm ayrıştırması.', varsayilan: '0' },
  IBRION: { ne: 'Yapının hesap boyunca nasıl değişeceği: 2: eşlenik gradyan ile relax (kılavuzlardaki kullanım), 0: moleküler dinamik.', varsayilan: 'NSW = -1 ya da 0 ise -1, değilse 0' },
  ISIF: { ne: 'Gerilme tensörünün hesaplanıp hesaplanmayacağı ve neyin gevşeyeceği. 2: yalnız atom konumları, 3: konumlar, hücre şekli ve hacmi.', varsayilan: 'IBRION = 0 ya da LHFCALC = .TRUE. ise 0, değilse 2' },
  NSW: { ne: 'En çok iyonik adım sayısı.', varsayilan: '0' },
  POTIM: { ne: 'İyonik relaxta adım genişliği (moleküler dinamikte zaman adımı).', varsayilan: 'IBRION = 1, 2, 3 için 0.5; IBRION = 5, 6 için 0.015; IBRION = 0 için varsayılan yok' },
  EDIFFG: { ne: 'İyonik relaxın durma ölçütü. Negatifse kuvvet ölçütüdür (eV/Å).', varsayilan: 'EDIFF × 10' },
  LATTICE_CONSTRAINTS: { ne: 'Hücre vektörlerinden hangilerinin değişebileceğini seçen üç mantıksal değer (a, b, c).', varsayilan: 'Wiki\'de varsayılan satırı yok', not: 'IBRION = 1, 2 ile birlikte VASP 6.4.3\'ten beri var. 6.5.0\'dan eski sürümlerde hata notu var. Eduline\'daki VASP sürümü doğrulanacak.' },
  ISYM: { ne: 'Simetrinin nasıl kullanılacağı.', varsayilan: 'USPP ile 1, LHFCALC = .TRUE. ise 3, değilse 2' },
  SYMPREC: { ne: 'POSCAR\'daki konumların simetri için ne kadar duyarlı kabul edileceği.', varsayilan: '1E-5' },
  LREAL: { ne: 'İzdüşüm işlemleri gerçek uzayda mı, ters uzayda mı yapılsın. .FALSE.: ters uzay.', varsayilan: '.FALSE.' },
  LWAVE: { ne: 'Hesap sonunda WAVECAR yazılsın mı.', varsayilan: '.TRUE.' },
  LCHARG: { ne: 'Yük yoğunluğu (CHGCAR) yazılsın mı.', varsayilan: '.TRUE. (VASP 6.0 ile 6.4.2 arasında .NOT.LH5)' },
  LAECHG: { ne: 'Tüm elektron yük yoğunluğunu ayrı dosyalara (AECCAR0, AECCAR2) yazar. Bader analizi için gerekir.', varsayilan: '.FALSE.' },
  ADDGRID: { ne: 'Augmentation yükleri için ek bir destek ızgarası kullanılsın mı.', varsayilan: '.FALSE.' },
  NPAR: { ne: 'Bantlar üzerinde paralel hesap ayarı. Eski bir etiket, Wiki yerine NCORE\'u öneriyor.', varsayilan: 'Kullanılabilir işlemci (rank) sayısı' },
  NCORE: { ne: 'Tek bir bandı paylaşan işlemci sayısı.', varsayilan: '1' },
  NSIM: { ne: 'RMM-DIIS algoritmasında aynı anda eniyilenen bant sayısı. Hızı etkiler, sonucu etkilemez.', varsayilan: '4' },
  IVDW: { ne: 'van der Waals dağılım düzeltmesi. 1: DFT-D2.', varsayilan: '0 (düzeltme yok)' },
  LVDW: { ne: 'Eski etiket, DFT-D2\'yi açardı. Artık geçersiz; .TRUE. verilirse IVDW kendiliğinden 1 olur.', varsayilan: 'Wiki IVDW sayfasına yönlendiriyor, ayrı varsayılan yok' },
  LOPTICS: { ne: 'Taban durum bulunduktan sonra frekansa bağlı dielektrik matrisi hesaplar.', varsayilan: '.FALSE.' },
  CSHIFT: { ne: 'Dielektrik tensörün Lorentz genişlemesi (eV).', varsayilan: 'LOPTICS için 0.1' },
  LRPA: { ne: '.TRUE.: yerel alan etkisi yalnız Hartree düzeyinde.', varsayilan: '.FALSE.' },
  NOMEGA: { ne: 'Frekans ızgarasındaki nokta sayısı.', varsayilan: 'GW için 100, ACFDT için 12. LOPTICS için Wiki\'de satır yok (doğrulanmadı)' },
  OMEGAMIN: { ne: 'Frekans ızgarasının en küçük değeri.', varsayilan: 'En küçük geçiş enerjisi (metallerde 0.05)' },
  OMEGAMAX: { ne: 'Frekans ızgarasının en büyük değeri (eV).', varsayilan: 'Dielektrik fonksiyonun en dış düğümü / 1.3' },
  OMEGAGAMIN: { ne: 'Wiki\'de böyle bir etiket sayfası yok (404). Kılavuzda yazım hatası olabilir.', varsayilan: DOGRULANMADI, not: 'Kılavuzdaki yazım olduğu gibi bırakıldı, Ata\'ya sorulacak.' },
  NGXF: { ne: 'İnce FFT ızgarasında birinci vektör boyunca nokta sayısı.', varsayilan: 'PREC, NGX, ENCUT ve ENAUG\'a göre ayarlanır' },
  NGYF: { ne: 'İnce FFT ızgarasında ikinci vektör boyunca nokta sayısı.', varsayilan: 'PREC, NGY, ENCUT ve ENAUG\'a göre ayarlanır' },
  NGZF: { ne: 'İnce FFT ızgarasında üçüncü vektör boyunca nokta sayısı.', varsayilan: 'PREC, NGZ, ENCUT ve ENAUG\'a göre ayarlanır' },
};

export interface IncarDosyasi {
  baslik: string;
  kod: string;
}

export interface IncarHesabi {
  id: string;
  ad: string;
  ozet: string;
  /** Hangi kılavuzdan alındığı. */
  kaynak: string;
  dosyalar: IncarDosyasi[];
  /** Sayfanın altında kısa notlar. Yalnız kılavuzlarda yazanlar. */
  notlar?: string[];
}

export const INCAR_HESAPLARI: readonly IncarHesabi[] = [
  {
    id: 'relax',
    ad: 'Relax (ISIF = 3, sonra ISIF = 2)',
    ozet: 'Önce hücre ve atomlar birlikte gevşer, sonra hücre sabit atomlar gevşer.',
    kaynak: 'Kılavuzlar sayfasındaki "Relax sırası" örneği (genel örnek, grubun standardı değil) ve yük yoğunluğu farkı kılavuzu',
    dosyalar: [
      {
        baslik: 'Adım 1: ISIF = 3',
        kod: `# Örnek geometri optimizasyonu INCAR'ı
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
LATTICE_CONSTRAINTS = .TRUE. .TRUE. .FALSE.   # 2B: a ve b gevşer, c (vakum) sabit
NSW   = 200       # Maksimum iyonik adım sayısı
EDIFFG = -0.01     # İyonik kuvvet yakınsama kriteri (-0.01 eV/Angstrom)

# Performans ve Paralelleştirme
NCORE  = 4         # Bir bandı paylaşan çekirdek sayısı; performansa göre ayarlayın
LREAL  = Auto      # Gerçek uzay projeksiyonu
LWAVE  = .FALSE.   # WAVECAR çıktısını disk tasarrufu için kapat
LCHARG = .TRUE.    # CHGCAR çıktısını al`,
      },
      {
        baslik: 'Adım 2: ISIF = 2 (yük yoğunluğu farkı kılavuzundaki INCAR)',
        kod: `System = 2H-TiSSe
PREC = Normal
ISTART = 0
ENCUT = 800
EDIFF = 1E-06
EDIFFG = -0.01
ISIF = 2
IBRION = 2
NSW = 200
POTIM = .1
ISYM = 1
NPAR = 4
IVDW = 1
#NBANDS = 8
LREAL = .FALSE.
LWAVE = .FALSE.
ISMEAR = 0
LCHARG = .TRUE.`,
      },
    ],
    notlar: [
      'Birinci adımın CONTCAR dosyası ikinci adımın POSCAR dosyası olur. İki adım ayrı klasörlerde gönderilir.',
      'İki INCAR farklı kaynaklardan. Birincisi genel bir örnek, ikincisi yük yoğunluğu farkı kılavuzundan.',
      'Relax\'ta vakum (c ekseni) her zaman sabit kalır. TRUBA\'da bunu LATTICE_CONSTRAINTS satırı yapar.',
      'Eduline\'da VASP 5.4.1 var, LATTICE_CONSTRAINTS orada yok. Satırı INCAR\'dan sil, iki adımı da sbatch walk_z ile gönder. walk_z c eksenini sabit tutar.',
    ],
  },
  {
    id: 'sc',
    ad: 'SC (öz-tutarlı hesap)',
    ozet: 'Bant yapısı kılavuzunun ilk adımı. Yük yoğunluğunu (CHGCAR) üretir.',
    kaynak: 'bant-yapisi.pdf, bölüm 2.1',
    dosyalar: [
      {
        baslik: 'INCAR (SC)',
        kod: `SYSTEM = Antimonene
#Electronic minimization
ENCUT = 600
ISMEAR = 0
SIGMA = 0.01
EDIFF = 1E-8
ISPIN = 1
IBRION = 2
ALGO = Normal
NBANDS = 96
GGA = PE`,
      },
    ],
  },
  {
    id: 'bant',
    ad: 'Bant yapısı (NSC)',
    ozet: 'SC hesabının CHGCAR dosyasını okur, yüksek simetri yolunda özdeğerleri hesaplar.',
    kaynak: 'bant-yapisi.pdf, bölüm 3.1',
    dosyalar: [
      {
        baslik: 'INCAR (NSC)',
        kod: `SYSTEM = "Silicene"
#Electronic minimization
ENCUT = 600
ISMEAR = 0
SIGMA = 0.01
EDIFF = 1E-6
# LORBIT = 11
ICHARG = 11
ISPIN = 1
IBRION = 2
ALGO = Normal
NBANDS = 96
GGA = PE`,
      },
    ],
    notlar: ['SC INCAR\'dan farkı: EDIFF 1E-6 ve ICHARG = 11. Kılavuzdaki SYSTEM adları iki dosyada farklı, bilerek düzeltilmedi.'],
  },
  {
    id: 'dos',
    ad: 'DOS',
    ozet: 'İki adım: önce öz-tutarlı hesap, sonra yoğun k ağında CHGCAR okuyan DOS hesabı.',
    kaynak: 'dos.pdf, bölüm 1.1 ve 2.1',
    dosyalar: [
      {
        baslik: 'INCAR (adım 1)',
        kod: `System = graphene
PREC = Normal
ENCUT = 600
ISMEAR = 0
SIGMA = 0.01
EDIFF = 1E-8
ISPIN = 1
IBRION = 2
ALGO = Normal
NBANDS = 32
IVDW = 1`,
      },
      {
        baslik: 'INCAR (adım 2)',
        kod: `System = SnSSe
PREC = Normal
ISPIN = 1
ENCUT = 520
EDIFF = 1E-06
IBRION = 2
NEDOS = 4000
LORBIT = 11
ICHARG = 11
NBANDS = 96
ISMEAR = 0
IVDW = 1
ALGO = Normal
SIGMA = 0.01`,
      },
    ],
    notlar: ['Kılavuzda ENCUT iki adımda farklı (600 ve 520).'],
  },
  {
    id: 'optik',
    ad: 'Optik',
    ozet: 'İki klasör: önce relax, sonra WAVECAR okuyup LOPTICS ile dielektrik fonksiyon.',
    kaynak: 'optik.pdf, bölüm 2 ve 3',
    dosyalar: [
      {
        baslik: 'INCAR (adım 1)',
        kod: `SYSTEM = 1T-SnSSe-O1
ISTART = 1
NBANDS = 96
ISMEAR = 1
SIGMA = 0.01
EDIFF = 1.E-6
EDIFFG =-0.005
LREAL =.FALSE.
ENCUT = 520
ALGO = N
NPAR = 4
NSIM= 1
LVDW = .TRUE.
#ISYM = 0
SYMPREC = 1E-9`,
      },
      {
        baslik: 'INCAR (adım 2)',
        kod: `SYSTEM = BP_MoSSe
ISTART = 1
ENCUT = 520
LREAL = .FALSE.
ALGO = N
NBANDS = 96
LOPTICS = .TRUE. ; CSHIFT = 0.005
LRPA = .FALSE.
NEDOS = 4800
NOMEGA = 2400
OMEGAGAMIN = 0
OMEGAMAX = 10
ISMEAR = 1
SIGMA = 0.01
EDIFF = 1.E-6
EDIFFG =-0.005
NPAR = 4
NSIM = 1
LCHARG = .FALSE.
LWAVE = .FALSE.
LVDW = .TRUE.
SYMPREC= 1.E-9`,
      },
    ],
    notlar: ['Kılavuzda k ağı iki adımda farklı (45 45 1 ve 73 73 1). Adım 1 INCAR\'ında NSW yok, bu yüzden bu INCAR tek başına relax yapmaz.'],
  },
  {
    id: 'fonon',
    ad: 'Fonon (phonopy, DFPT)',
    ozet: 'phonopy VASP-DFPT adımlarının 5. adımındaki INCAR. Süper hücrede kuvvet sabitleri hesaplanır.',
    kaynak: 'fonon.pdf, 5. adım (kaynaktaki örnek: BAs-CrP, manyetik)',
    dosyalar: [
      {
        baslik: 'INCAR (BAs-CrP, 331mag)',
        kod: `System =BAs-CrP
PREC = Accurate
ENCUT = 800
EDIFF = 1E-08
IALGO = 38
IBRION = 8
NSW = 1
LREAL = .FALSE.
LWAVE = .FALSE.
ISMEAR = 0
LCHARG = .FALSE.
ADDGRID = .TRUE.
SIGMA = 0.1
ISPIN = 2
MAGMOM = 18*0.0 9*3.0 9*0.0`,
      },
    ],
    notlar: ['Sistem manyetik değilse ISPIN ve MAGMOM satırları gerekmez. MAGMOM değerleri bu sisteme özel.'],
  },
  {
    id: 'bader',
    ad: 'Bader',
    ozet: 'Çekirdek ve valans yük yoğunluklarını yazdıran hesap. Sonra chgsum.pl ve bader çalışır.',
    kaynak: 'bader.pdf, bölüm 2',
    dosyalar: [
      {
        baslik: 'INCAR',
        kod: `System = SnSSe
ISPIN = 1
ENCUT = 500
EDIFF = 1E-06
IBRION = 2
NBANDS = 96
ISMEAR = 0
GGA = PE
SIGMA = 0.01
ALGO = Normal
IVDW = 1
LCHARG = .TRUE.
LAECHG = .TRUE.
NPAR = 4
NGXF = 320
NGYF = 320
NGZF = 50`,
      },
    ],
    notlar: ['Kılavuza göre kesin kullanılan parametreler: LCHARG, LAECHG, NPAR, NGXF, NGYF, NGZF.'],
  },
];

/** INCAR metninden etkin (yorum olmayan) etiket ve değer çiftleri. ";" bir satıra birden çok etiket yazılmasına izin verir. */
export function incarAyristir(kod: string): { etiket: string; deger: string }[] {
  const sonuc: { etiket: string; deger: string }[] = [];
  for (const satir of kod.split('\n')) {
    const temiz = satir.replace(/[#!].*$/, '');
    for (const parca of temiz.split(';')) {
      const i = parca.indexOf('=');
      if (i === -1) continue;
      const etiket = parca.slice(0, i).trim().toUpperCase();
      const deger = parca.slice(i + 1).trim();
      if (/^[A-Z_0-9]+$/.test(etiket)) sonuc.push({ etiket, deger });
    }
  }
  return sonuc;
}

export function wikiBaglantisi(etiket: string): string {
  return `${WIKI}/${encodeURIComponent(etiket)}`;
}

/** "INCAR'da yazmazsan" tablosu: kılavuzlardaki INCAR'larda geçen ve varsayılanı Wiki'den doğrulanan başlıca etiketler. */
export const VARSAYILAN_TABLOSU: readonly string[] = [
  'ENCUT', 'PREC', 'EDIFF', 'ISMEAR', 'SIGMA', 'ISPIN', 'ALGO', 'NELM', 'NBANDS', 'ISTART', 'ICHARG', 'GGA',
  'NSW', 'IBRION', 'ISIF', 'POTIM', 'EDIFFG', 'ISYM', 'LREAL', 'LWAVE', 'LCHARG', 'NEDOS', 'LORBIT', 'IVDW', 'LOPTICS', 'NCORE',
];
