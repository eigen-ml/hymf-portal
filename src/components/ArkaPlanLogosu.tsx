"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { GrupLogosu } from "@/components/ui/GrupLogosu";

// Giriş sayfasının kendi büyük logosu var, orada arka plan logosu konmaz.
const GIZLI_YOLLAR = ["/giris"];

/**
 * Tüm sayfaların arkasında duran büyük, soluk ve bulanık grup logosu (sunum kapağındaki gibi).
 * İçeriğin altında kalır, tıklamayı engellemez, ekran okuyuculardan gizlidir.
 */
export function ArkaPlanLogosu() {
  const pathname = usePathname();
  if (GIZLI_YOLLAR.some((y) => pathname === y || pathname.startsWith(`${y}/`)))
    return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Konum dış kutuda, dönüş iç kutuda (ikisi aynı transform'u kullanamaz). */}
      <div className="absolute left-1/2 top-1/2 aspect-square w-[max(90vmin,28rem)] -translate-x-[35%] -translate-y-1/2">
        <div className="logo-arka-don size-full">
          <GrupLogosu
            genislik={1000}
            className="size-full opacity-10 blur-[5px]"
          />
        </div>
      </div>
    </div>
  );
}
