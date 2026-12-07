// Yardım sohbeti için bilgi metnini siteden toplar: kılavuz sayfaları (TSX), INCAR verisi ve PDF kaynak HTML'leri.
// Build'de (prebuild) ve dev başlarken çalışır; çıktı src/lib/yardim/bilgi.generated.ts (git'e girmez).
// Amaç temiz biçim değil, düz metin: model gürültüyü tolere eder. Sayfa değişince bilgi kendiliğinden güncellenir.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (y) => readFileSync(join(kok, y), 'utf8');

const TSX = [
  ['Kılavuzlar: Kurulum ve sekmeler', 'src/app/kilavuzlar/GenelNotlar.tsx'],
  ['Kılavuzlar: VASP ve TRUBA nedir', 'src/app/kilavuzlar/NedirKutulari.tsx'],
  ['Kılavuzlar: Giriş dosyaları', 'src/app/kilavuzlar/GirisDosyalari.tsx'],
  ['Kılavuzlar: Dosyalar sekmesi', 'src/app/kilavuzlar/page.tsx'],
  ['TRUBA bağlantı kılavuzu', 'src/app/kilavuzlar/TrubaBaglanti.tsx'],
  ['TRUBA kuyruk ve betik', 'src/app/kilavuzlar/truba-kuyruk/page.tsx'],
  ['Eduline (lisans öğrencileri için okul sunucusu)', 'src/app/kilavuzlar/eduline/page.tsx'],
  ['Kampüs dışı erişim', 'src/app/kampus-disi-erisim/page.tsx'],
  ['INCAR sayfaları', 'src/app/kilavuzlar/incar/page.tsx'],
];

const VARLIKLAR = { '&apos;': "'", '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&#39;': "'" };
const varlik = (s) => s.replace(/&(apos|quot|amp|lt|gt|nbsp|#39);/g, (m) => VARLIKLAR[m] ?? m);

const sabitler = {};
for (const [, yol] of TSX) {
  if (!existsSync(join(kok, yol))) continue;
  for (const m of oku(yol).matchAll(/^const ([A-Z_]+) = '([^']*)';/gm)) sabitler[m[1]] = m[2];
}

function tsxMetni(kaynak) {
  let s = kaynak;
  s = s.replace(/^import[\s\S]*?;\s*$/gm, '');
  s = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  // başlık taşıyan bileşenler başlığa dönüşür
  s = s.replace(/<(?:Adim|Uyari|AcilirBolum|Panel|Bolum)\b[^>]*?\bbaslik="([^"]*)"[^>]*>/g, '\n## $1\n');
  s = s.replace(/<[A-Za-z][^>]*>|<\/[A-Za-z][^>]*>/g, ' ');
  s = s.replace(/\{' '\}/g, ' ');
  for (const [ad, deger] of Object.entries(sabitler)) {
    s = s.replaceAll('${' + ad + '}', deger).replaceAll('{' + ad + '}', deger);
  }
  s = varlik(s);
  return s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

function htmlMetni(kaynak) {
  let s = kaynak.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
  s = s.replace(/<(br|\/p|\/li|\/h\d|\/pre|\/tr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '');
  s = varlik(s);
  return s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

const parcalar = [];
// Elle yazılmış not ve açık sorular: sayfalarda olmayan kararlar.
if (existsSync(join(kok, 'icerik/yardim/grup-bilgisi.md'))) parcalar.push(oku('icerik/yardim/grup-bilgisi.md'));
if (existsSync(join(kok, 'docs/ata-ya-sorulacaklar.md'))) {
  parcalar.push('# Açık sorular (grupta henüz karar verilmemiş)\n' + oku('docs/ata-ya-sorulacaklar.md').replace(/^# .*\n/, ''));
}
for (const [baslik, yol] of TSX) {
  if (existsSync(join(kok, yol))) parcalar.push(`# ${baslik}\n${tsxMetni(oku(yol))}`);
}
parcalar.push(`# INCAR etiketleri ve hesap türleri (veri dosyası)\n${oku('src/lib/kilavuz/incar.ts')}`);
for (const ad of ['komutlar', 'bant-yapisi', 'dos', 'optik', 'fonon', 'bader', 'yuk-yogunlugu-farki']) {
  const yol = `docs/kilavuz-kaynak/${ad}.html`;
  if (existsSync(join(kok, yol))) parcalar.push(`# PDF kılavuzu: ${ad}\n${htmlMetni(oku(yol))}`);
}

const metin = parcalar.join('\n\n');
writeFileSync(
  join(kok, 'src/lib/yardim/bilgi.generated.ts'),
  `// OTOMATİK ÜRETİLİR (scripts/yardim-bilgi.mjs), elle düzenleme.\nexport const BILGI: string = ${JSON.stringify(metin)};\n`,
);
console.log(`yardim-bilgi: ${parcalar.length} parça, ${metin.length} karakter`);
