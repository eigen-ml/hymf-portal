"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isMember } from "@/lib/yetki";
import { YardimSohbeti } from "@/app/yardim/YardimSohbeti";

// Giriş sayfasında ve zaten sohbet sayfası olan /yardim'de görünmez.
const GIZLI_YOLLAR = ["/giris", "/yardim"];

/** Sağ altta yüzen yardım sohbeti. Yalnız onaylı üyelere görünür. */
export function YardimDugmesi() {
  const pathname = usePathname();
  const { profile, isLoading } = useAuth();
  const [acik, setAcik] = useState(false);
  // Panel ilk açılışta kurulur, sonra gizlenir. Böylece sohbet kapatınca kaybolmaz.
  const [kuruldu, setKuruldu] = useState(false);

  useEffect(() => {
    if (!acik) return;
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAcik(false);
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [acik]);

  const gizli = GIZLI_YOLLAR.some(
    (y) => pathname === y || pathname.startsWith(`${y}/`),
  );
  if (isLoading || !isMember(profile) || gizli) return null;

  return (
    <>
      {kuruldu && (
        <section
          id="yardim-paneli"
          role="dialog"
          aria-label="Yardım sohbeti"
          hidden={!acik}
          className="fixed inset-x-3 bottom-20 z-30 flex h-[min(34rem,calc(100dvh-8rem))] flex-col rounded-xl border border-line bg-surface shadow-pop sm:inset-x-auto sm:right-5 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-bold text-ink">Yardım</p>
            <button
              type="button"
              onClick={() => setAcik(false)}
              aria-label="Paneli kapat"
              className="rounded-lg p-1.5 text-ink-2 hover:bg-sunken hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1 p-3">
            <YardimSohbeti panel />
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => {
          setKuruldu(true);
          setAcik((a) => !a);
        }}
        aria-label={acik ? "Yardım sohbetini kapat" : "Yardım sohbetini aç"}
        aria-expanded={acik}
        aria-controls="yardim-paneli"
        className="fixed bottom-4 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-on-accent shadow-pop transition-colors hover:bg-accent-strong sm:bottom-5 sm:right-5"
      >
        {acik ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageCircle className="h-5 w-5" />
        )}
      </button>
    </>
  );
}
