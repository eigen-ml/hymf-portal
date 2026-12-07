import { getMevcutProfil } from '@/lib/auth/dal';
import { isMember } from '@/lib/yetki';
import { paketDosyasi } from '@/lib/kilavuz/paket';

// hesap-betikleri.tar.gz içindeki bir dosyayı (resim ya da indirme) yalnız onaylı üyelere verir.
// ?yol= paketteki birebir yoldur; listede yoksa 404. Diske yol çözülmez.

export async function GET(request: Request) {
  const profil = await getMevcutProfil();
  if (!isMember(profil)) {
    const url = new URL('/giris', request.url);
    url.searchParams.set('next', '/kilavuzlar#dosyalar');
    return Response.redirect(url, 303);
  }

  const { searchParams } = new URL(request.url);
  const yol = searchParams.get('yol') ?? '';
  const dosya = await paketDosyasi(yol);
  if (!dosya) return new Response('Bulunamadı', { status: 404 });

  const resimGoster = dosya.tur === 'resim' && !searchParams.has('indir');
  const ad = dosya.yol.split('/').pop() ?? 'dosya';
  return new Response(new Uint8Array(dosya.veri), {
    headers: {
      'Content-Type': resimGoster ? dosya.mime! : 'application/octet-stream',
      'Content-Disposition': `${resimGoster ? 'inline' : 'attachment'}; filename="${ad.replace(/[^\w.-]/g, '_')}"`,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
