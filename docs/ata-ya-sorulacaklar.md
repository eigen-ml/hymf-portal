# Ata'ya sorulacaklar

Kılavuzlara yazılmadı, kararı Ata verir. Tarih: 7 Ara 2026.

## Kılavuzlardaki çelişkiler (sayfalara olduğu gibi konuldu)
- Bant: SC INCAR'ında `SYSTEM = Antimonene`, NSC INCAR'ında `SYSTEM = "Silicene"`. Yalnız başlık, hesabı etkilemez.
- DOS: ENCUT adım 1'de 600, adım 2'de 520. Adım 2 CHGCAR okuduğu için iki adımda aynı olmalı mı?
- Optik: k ağı adım 1'de 45x45x1, adım 2'de 73x73x1. WAVECAR aktarımında aynı olması gerekir.
- Optik adım 2'de `OMEGAGAMIN` var. VASP Wiki'de bu adla sayfa yok (404). `OMEGAMIN` olabilir mi?
- Optik INCAR'larında `LVDW = .TRUE.` var. Wiki'ye göre LVDW artık geçersiz, `IVDW = 1` yerine kendiliğinden geçiyor. Güncellensin mi?
- Optik adım 1'de `EDIFFG` var ama `NSW` yok, bu INCAR relax yapmaz. Doğru mu?
- Fonon: ENCUT 800, DOS'ta 520, SC'de 600, Bader'de 500. Hangisi grubun standardı?
- Karar (Ata, 7 Ara): fononda walk_z atılmaz, walk_std kullanılır. fonon.pdf'in 4. adımı hâlâ "walk_z dosyasını atın" diyor, kaynağı docs/kilavuz-kaynak'ta düzeltilip PDF yenilenmeli.
- Fonon kılavuzunda "Snarm makine" ne demek, okunamadı.

## Fizik kararları (sayfalarda seçenek önerilmedi)
- ENCUT: Wiki varsayılanı POTCAR'daki en büyük ENMAX. Kılavuzlarda 500, 520, 600, 800 kullanılmış. Grup standardı yok.
- k ağı: kılavuzlarda 16x16x1 (SC), 32x32x1 (DOS), 45x45x1 ve 73x73x1 (optik), 3x3x1 (fonon). Yakınsama testi kaynağı yok.
- ISPIN ve MAGMOM: yalnız fonon kılavuzunda ISPIN = 2 ve MAGMOM var. Diğerlerinde ISPIN = 1. Manyetik malzemede ne yapılacağı yazılı değil.
- Relax örneğindeki `LATTICE_CONSTRAINTS` VASP 6.4.3 ve sonrasında IBRION = 1, 2 ile var (Wiki). Eski dosyalardaki küme VASP 5.4.1 kullanmış ve 2B için ayrı bir `vasp_z` derlemesi çağırmış. Ata: Eduline'daki VASP eski, bu satır orada çalışmaz. Kesin sürüm doğrulanacak.

## Eduline ve TRUBA
- Eduline'daki VASP sürümü, `walk_z` ve `walk_std` yolları, kuyruk sistemi: Eduline'da komutlarla doğrulanacak.
- Eski dosyalardaki küme (`xcat`, bölüm `research`) Eduline mı? Bilinmiyor.
- TRUBA'nın açılımı ve işleten kurum: docs.truba.gov.tr sertifika hatası verdiği için doğrulanamadı, sayfalara yazılmadı.
