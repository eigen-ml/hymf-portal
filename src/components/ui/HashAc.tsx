'use client';

import { useEffect } from 'react';

// Adreste #baslik varsa ve o başlık kapalı bir açılır bölümün içindeyse bölümü açıp başlığa kayar.
// Sayfa kapalı bölümlerle geldiğinde #calistir gibi bağlantılar boşa düşmesin diye.
export function HashAc() {
  useEffect(() => {
    const ac = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (!h) return;
      const el = document.getElementById(h);
      if (!el) return;
      for (let d = el.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
      el.scrollIntoView();
    };
    ac();
    window.addEventListener('hashchange', ac);
    return () => window.removeEventListener('hashchange', ac);
  }, []);
  return null;
}
