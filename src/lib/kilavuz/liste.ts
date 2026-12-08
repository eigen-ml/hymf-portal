// Hesap kılavuzları: icerik/kilavuzlar/ altındaki dosyalar. Dosya adları burada sabit; yalnız bu listedeki
// dosyalar indirilebilir (bkz. src/app/kilavuzlar/dosya/[ad]/route.ts). PDF kaynakları: docs/kilavuz-kaynak/.

export interface KilavuzDosyasi {
  /** icerik/kilavuzlar/ altındaki dosya adı. */
  dosya: string;
  baslik: string;
  aciklama: string;
  /** Sayfa sayısı (PDF) veya kısa tür bilgisi. */
  bilgi: string;
  tur: 'pdf' | 'veri' | 'ovpn' | 'sunum' | 'paket';
  /** İndirilen dosyanın adı, dosya adından farklıysa (ör. walk_std_eduline → walk_std). */
  indirmeAdi?: string;
  /** Yalnız bir sunucuya ait dosya. Kılavuzlar sayfası kadroya göre sıralar. */
  sunucu?: 'truba' | 'eduline';
}

export const KILAVUZLAR: readonly KilavuzDosyasi[] = [
  {
    dosya: 'truba-hesap-aktivasyonu.pdf',
    baslik: 'TRUBA hesap aktivasyonu ve mail örneği',
    aciklama: 'Portal kaydı, grid-teknik@ulakbim.gov.tr adresine atılacak mail (danışman CC\'de) ve hazır mail metni.',
    bilgi: '2 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'komutlar.pdf',
    baslik: 'Sık kullanılan komutlar',
    aciklama: 'İş gönderme, dosya işlemleri, POTCAR, phonopy, vaspkit kodları ve Bader komutları tek sayfada.',
    bilgi: '2 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'bant-yapisi.pdf',
    baslik: 'Bant yapısı hesabı',
    aciklama: 'Öz-tutarlı (SC) hesap, yüksek simetri yolunda NSC hesap (VASPKIT 302) ve vaspkit ile bant grafiği.',
    bilgi: '9 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'dos.pdf',
    baslik: 'Durum yoğunluğu (DOS) hesabı',
    aciklama: 'İki adımlı hesap, VASPKIT 11 → 111 ile TDOS.dat ve Origin\'de yumuşatma.',
    bilgi: '6 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'fonon.pdf',
    baslik: 'Fonon hesabı (phonopy)',
    aciklama: 'phonopy VASP-DFPT adımları, süper hücre ve band.conf, grubun kullandığı komut sırası.',
    bilgi: '6 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'optik.pdf',
    baslik: 'Optik hesapları',
    aciklama: 'İki klasörlü hesap, VASPKIT 71 → 710 ile IMAG.in ve ε2(ω) grafiği.',
    bilgi: '4 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'bader.pdf',
    baslik: 'Bader yük analizi',
    aciklama: 'CHGCAR_sum oluşturma, bader programı, ZVAL ile net yükün hesabı.',
    bilgi: '4 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'yuk-yogunlugu-farki.pdf',
    baslik: 'Yük yoğunluğu farkı hesabı',
    aciklama: 'Aynı ızgarada üç CHGCAR ve VESTA\'da çıkarma ile yük yoğunluğu farkı haritası.',
    bilgi: '5 sayfa',
    tur: 'pdf',
  },
  {
    dosya: 'POSCAR_SnSSe.vasp',
    baslik: 'POSCAR_SnSSe.vasp',
    aciklama: 'Örnek SnSSe 4×4 hücresi (48 atom), Bader kılavuzunda kullanılıyor.',
    bilgi: 'VASP yapı dosyası',
    tur: 'veri',
  },
  {
    dosya: 'walk_std',
    baslik: 'walk_std (TRUBA)',
    aciklama: 'TRUBA\'da gerçek hesap için iş betiği (orfoz kuyruğu, 56 çekirdek, 1 gün, VASP 6.6.0). Eduline\'daki walk_std ile aynı dosya değil. Si testindeki job.sh ile karıştırmayın.',
    bilgi: 'SLURM iş betiği',
    tur: 'veri',
    sunucu: 'truba',
  },
  {
    dosya: 'walk_std_eduline',
    indirmeAdi: 'walk_std',
    baslik: 'walk_std (Eduline)',
    aciklama: 'Eduline\'da relax, strain ve yakınsama dışındaki hesaplar için (VASP 5.4.1). Sunucuda ~/walk_std olarak hazır, kopyalaman yeterli.',
    bilgi: 'SLURM iş betiği',
    tur: 'veri',
    sunucu: 'eduline',
  },
  {
    dosya: 'walk_z_eduline',
    indirmeAdi: 'walk_z',
    baslik: 'walk_z (Eduline)',
    aciklama: 'Eduline\'da 2B relax için, c eksenini (vakum) sabit tutar. Relax\'ın iki adımı, strain ve yakınsama bununla. TRUBA\'da walk_z yok, orada vakumu INCAR\'daki LATTICE_CONSTRAINTS sabitler.',
    bilgi: 'SLURM iş betiği',
    tur: 'veri',
    sunucu: 'eduline',
  },
  {
    dosya: 'hesap-betikleri.tar.gz',
    baslik: 'hesap-betikleri.tar.gz',
    aciklama:
      'Grubun iş betikleri: barbun (40 çekirdek), hamsi (56) ve orfoz (112) için vasp_std, vasp_gam ve vasp_ncl. Bader kılavuzundaki chgsum.pl ve bader programı da içinde.',
    bilgi: 'tar.gz, 11 dosya',
    tur: 'paket',
  },
  {
    dosya: 'HYMF_Sunum_Taslagi.pptx',
    baslik: 'HYMF sunum taslağı',
    aciklama:
      'Kapak (ad, öğrenci no, danışman), içindekiler, giriş, yöntem, bulgular, sonuç, APA kaynakça ve teşekkür slaytları. Sayfa numarası kendiliğinden gelir; her slaytta ne yazılacağı konuşmacı notlarında.',
    bilgi: 'PowerPoint, 12 slayt',
    tur: 'sunum',
  },
];

// TRUBA OpenVPN yapılandırma dosyaları. Kaynak: docs.truba.gov.tr (OpenVPN Bağlantısı sayfası), 13 Eki 2026'da
// indirildi. Kişisel anahtar yok; giriş TRUBA kullanıcı adı ve şifresiyle. TRUBA değiştirirse yeniden indirin.
export const TRUBA_DOSYALARI: readonly KilavuzDosyasi[] = [
  {
    dosya: 'TRUBA-genel.ovpn',
    baslik: 'TRUBA-genel.ovpn',
    aciklama: 'Windows ve Linux için. Mac\'te iOS dosyası sorun çıkarırsa bunu kullanın.',
    bilgi: 'OpenVPN yapılandırması',
    tur: 'ovpn',
  },
  {
    dosya: 'TRUBA-ios.ovpn',
    baslik: 'TRUBA-ios.ovpn',
    aciklama: 'TRUBA\'nın Mac kılavuzunda verilen dosya.',
    bilgi: 'OpenVPN yapılandırması',
    tur: 'ovpn',
  },
];
