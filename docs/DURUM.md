# Durum notu (8 Ara 2026)

Oturum uzayınca bağlam kaybolmasın diye yazıldı. Canlı durumun ayrıntısı Claude belleğindeki `canli-durum` dosyasında.

## Canlıda ne var
- Canlı: https://hymf-portal.vercel.app, son push `bbb0ca5` (8 Ara). Geri dönüş noktası `db3b6d5`. Ondan önce `1a81123`.
- 8 Ara'da canlıya giren: yardım sohbetinde hata günlüğü ve hata türüne göre mesaj (`db3b6d5`), her sayfada sağ altta yüzen sohbet düğmesi (`db3b6d5`), sayfa arkasında soluk bulanık logo (`bbb0ca5`).
- Dal: `feat/lisans-yl-ayrimi`. Canlıya alma: `git push origin feat/lisans-yl-ayrimi:main`, önce migration, sonra push. Yalnız Ata "canlıya al" deyince.
- Dalda olup canlıda olmayanlar:
  - `279bbcd` Dosyalar sekmesinde POTCAR bölümü (düğme `POTCAR_URL` ile açılır).
  - `0c45910` Eduline: klasörü yönetici açar, grafen relax örneği, walk_z ve sbatch.
  - `c6e3cfc` Yardım sohbeti (`/yardim`).

## Bu oturumda yapılanlar
1. Lisans ve yüksek lisans ayrımı: toplantıda "Kimler için" (RLS, takvim akışı, .ics, Telegram), lisansa danışman yok, kılavuzlar kadroya göre.
2. Pano ve menü sadeleşti.
3. Giriş sayfası ve Pano karşılamasında yavaş dönen logo (CSS, uygun cihazda three.js).
4. Kılavuzlar: LAMMPS çıktı, Dosyalar'da paket gezgini, VASP ve TRUBA nedir, INCAR sayfaları.
5. Eduline kılavuzu genişledi, bilinmeyenler "Doğrulanacak" ile işaretli.
6. Sayfa açıklamaları kısaldı, Kampüs dışı erişim ayrı sayfa oldu.
7. Yardım sohbeti: Gemini, günde 20 soru, bilgi kılavuz sayfalarından build'de toplanır.

## Yarın (9 Ara) yapılacaklar
Ata bunları Claude'a bıraktı: bilgisayarı kullanarak ya da baron'a bakarak yapılacak. ("baron" Ata'nın mesajında böyle geçiyor, neyi kastettiği belli değil, sorulacak.)
1. Yardım sohbetinin gerçek hatası: Vercel panelinde Logs'a bakılacak, `[yardim]` satırı aranacak (status, ileti, model). Önce `/yardim`'de bir soru sorulup kullanıcıya dönen mesaja da bakılacak (kota, model adı, anahtar ya da bölge, sunucu). Nedene göre düzeltilir: 429 ise bilgi metni küçültülür (her soruda yaklaşık 35 bin token) ya da ücretli katman, 404 ise `GEMINI_MODEL` adı, 400/403 ise anahtar ya da bölge. Ortam değişkeni değişirse yeni dağıtım gerekir.
2. Sohbet destek temsilcisi gibi çalışacak. Sitelerdeki sağ alttaki küçük sohbet penceresi gibi: biri "şu adımda takıldım" der, asistan hemen kısa ve adım adım cevap verir. Düğme ve panel hazır (`src/components/YardimDugmesi.tsx`), cevabın kalitesi ve hızı çalışınca ayarlanacak: sistem komutu (`src/lib/yardim/komut.ts`) kısa ve takılınan adıma odaklı cevap verecek şekilde gözden geçirilir, gerekirse hızlı model seçilir.
3. Çalışınca canlıya alma: yalnız Ata "canlıya al" deyince.

## Bekleyenler (sırayla)
- `GEMINI_API_KEY` ve `GEMINI_MODEL` Vercel'de ekli (Production ve Preview). Model `gemini-flash-lite-latest`. Anahtar AI Studio'da ücretsiz katmanda görünüyor. Sohbet canlıda henüz çalışmadı, nedeni yukarıdaki "Yarın" bölümünde.
- Vercel'e `POTCAR_URL` eklenecek (pseudoPOT klasörünün Drive bağlantısı, https). Önce Drive'a yüklenmeli ve "bağlantıya sahip olan görüntüler" yapılmalı.
- Migration `20261109000000_yardim_sohbeti.sql` canlıda çalıştı (7 Ara).
- Yarın okulda: `docs/eduline-taslak/komutlar.md` içindeki komutlar Eduline'da çalıştırılıp çıktı yapıştırılacak. Sonra `/kilavuzlar/eduline` gerçek bilgiyle tamamlanacak, "Doğrulanacak" kutuları kalkacak.
- `fonon.pdf` 4. adım ("walk_z dosyasını atın") `docs/kilavuz-kaynak/fonon.html`'de düzeltilip PDF yenilenecek (Ata'nın işi).
- `docs/eduline-taslak/walk_z` ve `walk_std` temiz şablonları Ata onaylayacak. Eduline'da denenmedi.
- `docs/ata-ya-sorulacaklar.md` içindeki açık sorular (ENCUT, k ağı, optik INCAR çelişkileri) kararlaşınca kılavuzlara işlenecek.
- Chatbot ilk gerçek sorularla denenecek. Saçma cevap çıkarsa `icerik/yardim/grup-bilgisi.md` ve sistem komutu (`src/lib/yardim/komut.ts`) düzeltilir.

## Yardım sohbeti nasıl işliyor
- Sayfa `src/app/yardim/`, API `src/app/api/yardim/route.ts` (yalnız onaylı üye, anahtar sunucuda).
- Bilgi metni `scripts/yardim-bilgi.mjs` ile üretilir (`prebuild` ve `predev`), çıktı `src/lib/yardim/bilgi.generated.ts` git'e girmez. Kaynaklar: kılavuz sayfaları (TSX), `src/lib/kilavuz/incar.ts`, `docs/kilavuz-kaynak/*.html`, `icerik/yardim/grup-bilgisi.md`, `docs/ata-ya-sorulacaklar.md`.
- Sistem komutu `src/lib/yardim/komut.ts`. Günlük sınır 20, SQL fonksiyonu `ai_hak_kullan()` içinde sabit.
- Sorular saklanmaz. Yeni kılavuz sayfası eklenince `scripts/yardim-bilgi.mjs` içindeki TSX listesine eklenir.

## Kurallar (Ata)
- Commit mesajına yapay zekâ imzası (Co-Authored-By vb.) eklenmez.
- Site metinleri Ata'nın ağzından: kısa, sade, emoji ve noktalı virgül yok. Başlıklar kısa.
- Bilgi uydurulmaz. Doğrulanamayan "doğrulanmadı" diye işaretlenir.
- Dosya silmeden ve veritabanı verisini değiştirmeden önce gösterilir.
- `docs/kilavuz-kaynak/` ve `.claude/` değişiklikleri commit'lenmez, dokunulmaz.
- POTCAR ve VASP dosyaları repoya girmez (repo herkese açık, lisans). Drive bağlantısı Vercel env ile verilir.
- Canlı Supabase ve Vercel'e Claude doğrudan erişmez. Betik yazılır, Ata `!` ile çalıştırır.
