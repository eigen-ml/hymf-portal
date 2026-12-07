import { GoogleGenAI } from '@google/genai';
import { getMevcutProfil } from '@/lib/auth/dal';
import { isMember } from '@/lib/yetki';
import { createClient } from '@/lib/supabase/server';
import { SISTEM } from '@/lib/yardim/komut';

// Yardım sohbeti. Yalnız onaylı üyeler, günlük 20 soru (veritabanında sayılır, bkz. ai_hak_kullan).
// Anahtar yalnız sunucuda. Sorular saklanmaz. Yanıt düz metin akışıdır.

export const maxDuration = 60;

const GUNLUK_HAK = 20;
const EN_FAZLA_MESAJ = 8;
const EN_FAZLA_UZUNLUK = 2000;

interface Mesaj {
  rol: 'user' | 'model';
  metin: string;
}

function mesajlariAl(govde: unknown): Mesaj[] | null {
  const liste = (govde as { mesajlar?: unknown })?.mesajlar;
  if (!Array.isArray(liste) || liste.length === 0) return null;
  const mesajlar: Mesaj[] = [];
  for (const m of liste.slice(-EN_FAZLA_MESAJ)) {
    const rol = (m as Mesaj)?.rol;
    const metin = (m as Mesaj)?.metin;
    if ((rol !== 'user' && rol !== 'model') || typeof metin !== 'string') return null;
    const temiz = metin.trim().slice(0, EN_FAZLA_UZUNLUK);
    if (temiz) mesajlar.push({ rol, metin: temiz });
  }
  // Sohbet kullanıcıyla başlamalı ve onunla bitmeli.
  while (mesajlar.length && mesajlar[0].rol !== 'user') mesajlar.shift();
  if (!mesajlar.length || mesajlar[mesajlar.length - 1].rol !== 'user') return null;
  return mesajlar;
}

const json = (mesaj: string, status: number) => Response.json({ hata: mesaj }, { status });

export async function POST(request: Request) {
  const profil = await getMevcutProfil();
  if (!isMember(profil)) return json('Giriş yapman gerekiyor.', 401);

  const anahtar = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim();
  if (!anahtar || !model) return json('Yardım sohbeti henüz açılmadı.', 503);

  let govde: unknown;
  try {
    govde = await request.json();
  } catch {
    return json('Geçersiz istek.', 400);
  }
  const mesajlar = mesajlariAl(govde);
  if (!mesajlar) return json('Geçersiz istek.', 400);

  const supabase = await createClient();
  const { data: sayi, error } = await supabase.rpc('ai_hak_kullan');
  if (error) return json('Sayaç çalışmadı, biraz sonra dene.', 500);
  if (typeof sayi !== 'number' || sayi < 0) {
    return json(`Bugünkü ${GUNLUK_HAK} soru hakkın bitti. Yarın tekrar dene ya da Ata'ya sor.`, 429);
  }

  const ai = new GoogleGenAI({ apiKey: anahtar });
  let akis;
  try {
    akis = await ai.models.generateContentStream({
      model,
      contents: mesajlar.map((m) => ({ role: m.rol, parts: [{ text: m.metin }] })),
      config: { systemInstruction: SISTEM, temperature: 0.2, maxOutputTokens: 1500 },
    });
  } catch {
    return json('Model yanıt vermedi, biraz sonra dene.', 502);
  }

  const kodla = new TextEncoder();
  const akisGovdesi = new ReadableStream<Uint8Array>({
    async start(kontrol) {
      try {
        for await (const parca of akis) {
          if (parca.text) kontrol.enqueue(kodla.encode(parca.text));
        }
      } catch {
        kontrol.enqueue(kodla.encode('\n\n(Yanıt yarıda kesildi, tekrar dene.)'));
      }
      kontrol.close();
    },
  });

  return new Response(akisGovdesi, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Kalan-Hak': String(Math.max(0, GUNLUK_HAK - sayi)),
    },
  });
}
