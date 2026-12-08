// Yönetici önizleme modu: yönetici portalı lisans, yüksek lisans ya da doktora öğrencisi gibi görür.
// Yalnız görünümü değiştirir; veritabanı erişimi ve RLS yöneticinin gerçek hesabıyla aynı kalır.
// Çerez yalnız yöneticide dikkate alınır, başkasında yok sayılır.

import type { Kadro, Profile } from '@/types/database';
import { isAdmin } from '@/lib/yetki';

export const ONIZLEME_CEREZI = 'hymf-onizleme';

export const ONIZLEME_KADROLARI = ['lisans', 'yuksek_lisans', 'doktora'] as const satisfies readonly Kadro[];
export type OnizlemeKadro = (typeof ONIZLEME_KADROLARI)[number];

export function onizlemeKadrosu(deger: string | null | undefined): OnizlemeKadro | null {
  return ONIZLEME_KADROLARI.find((k) => k === deger) ?? null;
}

/** Gerçek profil yöneticiyse ve geçerli bir kadro seçildiyse, o kadronun sıradan üyesi gibi görünen profil döner. */
export function onizlemeUygula(profil: Profile | null, kadro: OnizlemeKadro | null): Profile | null {
  if (!profil || !kadro || !isAdmin(profil)) return profil;
  return { ...profil, kadro, yetki: 'uye' };
}
