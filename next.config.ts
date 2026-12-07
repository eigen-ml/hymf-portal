import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Kılavuz dosyaları public/ dışında durur (yalnız üyeler indirir); sunucu fonksiyonuna eklenmeleri gerekir.
  outputFileTracingIncludes: {
    '/kilavuzlar/dosya/*': ['./icerik/kilavuzlar/*'],
    '/kilavuzlar': ['./icerik/kilavuzlar/hesap-betikleri.tar.gz'],
    '/kilavuzlar/paket': ['./icerik/kilavuzlar/hesap-betikleri.tar.gz'],
  },
};

export default nextConfig;
