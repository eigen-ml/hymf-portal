import 'server-only';

// icerik/kilavuzlar/hesap-betikleri.tar.gz paketinin içini okur (kaynak bu pakettir). Dosya yolu hiçbir
// zaman kullanıcıdan alınıp diske gidilmez: paket bir kez açılır, istenen yol bu listede birebir aranır.
// Listede olmayan yol bulunamaz; "../" gibi yollar listede olmadığı için zaten eşleşmez.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

export type PaketDosyasi = {
  /** Paket içindeki yol, ör. hesap_betikleri/hamsi_std. */
  yol: string;
  boyut: number;
  tur: 'metin' | 'resim' | 'ikili';
  /** Yalnız metin için. */
  icerik?: string;
  /** Yalnız resim için. */
  mime?: string;
};

type Kayit = PaketDosyasi & { veri: Buffer };

const PAKET = path.join(process.cwd(), 'icerik', 'kilavuzlar', 'hesap-betikleri.tar.gz');
const METIN_SINIRI = 64 * 1024;
const RESIM_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
};

function metinMi(veri: Buffer): string | null {
  if (veri.length > METIN_SINIRI || veri.subarray(0, 8000).includes(0)) return null;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(veri);
  } catch {
    return null;
  }
}

function ustYazi(b: Buffer, bas: number, son: number): string {
  const s = b.subarray(bas, son);
  const bitis = s.indexOf(0);
  return s.subarray(0, bitis === -1 ? s.length : bitis).toString('utf8');
}

function paketiAc(tar: Buffer): Kayit[] {
  const kayitlar: Kayit[] = [];
  let konum = 0;
  while (konum + 512 <= tar.length) {
    const baslik = tar.subarray(konum, konum + 512);
    if (baslik.every((x) => x === 0)) break;
    const ad = ustYazi(baslik, 0, 100);
    const boyut = parseInt(ustYazi(baslik, 124, 136).trim() || '0', 8);
    const tip = String.fromCharCode(baslik[156] || 48);
    const onek = ustYazi(baslik, 345, 500);
    const yol = (onek ? `${onek}/${ad}` : ad).replace(/^\.\//, '');
    konum += 512;
    const veri = tar.subarray(konum, konum + boyut);
    konum += Math.ceil(boyut / 512) * 512;

    // Yalnız düz dosyalar; klasör, bağlantı ve uzantı başlıkları atlanır.
    if (tip !== '0' || !yol || yol.startsWith('/') || yol.split('/').includes('..')) continue;
    const mime = RESIM_MIME[path.extname(yol).toLowerCase()];
    const metin = mime ? null : metinMi(veri);
    kayitlar.push({
      yol,
      boyut,
      tur: mime ? 'resim' : metin !== null ? 'metin' : 'ikili',
      ...(metin !== null ? { icerik: metin } : {}),
      ...(mime ? { mime } : {}),
      veri: Buffer.from(veri),
    });
  }
  return kayitlar.sort((a, b) => a.yol.localeCompare(b.yol, 'en'));
}

let onbellek: Promise<Map<string, Kayit>> | null = null;

function yukle(): Promise<Map<string, Kayit>> {
  onbellek ??= readFile(PAKET)
    .then((gz) => new Map(paketiAc(gunzipSync(gz)).map((k) => [k.yol, k])))
    .catch((e) => {
      onbellek = null;
      throw e;
    });
  return onbellek;
}

/** Ağaç için: yol, boyut, tür ve metin içeriği (ikili ve resim verisi olmadan). */
export async function paketDosyalari(): Promise<PaketDosyasi[]> {
  const harita = await yukle();
  return [...harita.values()].map((k) => ({
    yol: k.yol,
    boyut: k.boyut,
    tur: k.tur,
    ...(k.icerik !== undefined ? { icerik: k.icerik } : {}),
    ...(k.mime ? { mime: k.mime } : {}),
  }));
}

/** İzinli listede birebir eşleşen dosya; yoksa null. */
export async function paketDosyasi(yol: string): Promise<{ yol: string; veri: Buffer; tur: PaketDosyasi['tur']; mime?: string } | null> {
  const k = (await yukle()).get(yol);
  return k ? { yol: k.yol, veri: k.veri, tur: k.tur, mime: k.mime } : null;
}
