'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/cn';
import { GrupLogosu } from './GrupLogosu';

// three.js yalnız uygun cihazda, sayfa çizildikten sonra indirilir; ilk yük paketine girmez.
const LogoSahnesi = dynamic(() => import('./LogoSahnesi'), { ssr: false, loading: () => null });

/** Çizim alanı logonun kaç katı (LogoSahnesi.SAHNE_KATI ile aynı; sahne modülünü ilk pakete çekmemek için burada). */
const SAHNE_KATI = 1.9;

function webglVar(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Giriş sayfası ve Pano karşılaması için dönen grup logosu.
 * - Varsayılan: 48 sn'de bir dönen düz logo (yalnız CSS).
 * - Masaüstünde ve WebGL varsa: three.js sahnesi (logo + atom yörüngeleri), düz logonun yerini alır.
 * - Hareketi azalt açıksa dönüş durur (globals.css), three hiç yüklenmez.
 * - Adreste ?logo=css varsa three kapalı kalır (iki sürümü karşılaştırmak için).
 */
export function DonenLogo({ genislik, ustte = false, className }: { genislik: number; ustte?: boolean; className?: string }) {
  const [uygun, setUygun] = useState(false);
  const [hazir, setHazir] = useState(false);
  const hazirOldu = useCallback(() => setHazir(true), []);

  useEffect(() => {
    const azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
    const genis = window.matchMedia('(min-width: 768px) and (pointer: fine)');
    const zorlaCss = new URLSearchParams(window.location.search).get('logo') === 'css';
    const degerlendir = () => setUygun(!azalt.matches && genis.matches && !zorlaCss && webglVar());
    degerlendir();
    azalt.addEventListener('change', degerlendir);
    genis.addEventListener('change', degerlendir);
    return () => {
      azalt.removeEventListener('change', degerlendir);
      genis.removeEventListener('change', degerlendir);
    };
  }, []);

  const sahneAcik = uygun && hazir;

  return (
    <div className={cn('relative shrink-0', className)} style={{ width: genislik, height: genislik }}>
      <div className={cn('logo-don-sahne size-full', sahneAcik && 'invisible')}>
        <div className="logo-don-eksen size-full">
          <div className="logo-don-yuz size-full">
            <GrupLogosu genislik={genislik} ustte={ustte} />
          </div>
        </div>
      </div>
      {uygun && (
        <div
          className="pointer-events-none absolute"
          style={{
            width: genislik * SAHNE_KATI,
            height: genislik * SAHNE_KATI,
            left: -(genislik * (SAHNE_KATI - 1)) / 2,
            top: -(genislik * (SAHNE_KATI - 1)) / 2,
          }}
        >
          <LogoSahnesi onHazir={hazirOldu} />
        </div>
      )}
    </div>
  );
}
