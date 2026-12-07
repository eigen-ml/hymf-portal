import { CheckCircle2 } from "lucide-react";
import { requireMember } from "@/lib/auth/dal";
import { SayfaBasligi } from "@/components/ui";

export default async function Page() {
  await requireMember();

  return (
    <div className="space-y-8">
      <SayfaBasligi
        baslik="Kampüs dışı erişim"
        aciklama="Makale ve veri tabanlarına okul dışından girmek."
      />

      {/* Kaynak: kutuphane.ankara.edu.tr/kampus-disi-erisim ve bid.ankara.edu.tr/proxy (13 Eki 2026). */}
      <div className="space-y-6">
        <div className="bg-surface border border-line rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-ink">
            Kampüs dışından makale ve veri tabanı erişimi
          </h2>
          <div className="text-sm text-ink-2 space-y-3 leading-relaxed">
            <p>
              Üniversitenin abone olduğu veri tabanlarına lisans gereği yalnız
              Ankara Üniversitesi IP adreslerinden girilebilir. Kampüs dışından
              iki yol var:
            </p>
            <ul className="space-y-3 pl-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink">KDS ile kurumsal giriş:</strong>{" "}
                  yayıncının sitesinde &quot;Kurumsal Giriş&quot; seçeneğinden
                  Ankara Üniversitesi&apos;ni seçip KDS bilgilerinizle girin;
                  proxy ayarı gerekmez. Listede ScienceDirect, AIP, ACS, IOP,
                  Nature, SpringerLink, Wiley, Web of Science ve Scopus da var.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-ok shrink-0 mt-0.5" />
                <div>
                  <strong className="text-ink">Proxy sunucusu:</strong>{" "}
                  tarayıcının proxy ayarlarını yapın. Kullanıcı adı{" "}
                  <code className="font-mono">TC-kimlik-no@ankara.edu.tr</code>,
                  şifre KDS şifreniz. Sunucu adresi ve ayarlar{" "}
                  <a
                    href="https://bid.ankara.edu.tr/proxy/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link underline"
                  >
                    Bilgi İşlem proxy sayfasındaki
                  </a>{" "}
                  Firefox kılavuzunda. İşiniz bitince proxy&apos;yi kapatmanız
                  önerilir.
                </div>
              </li>
            </ul>
            <p className="text-ink-3">
              Kaynak ve veri tabanlarının tam listesi:{" "}
              <a
                href="https://kutuphane.ankara.edu.tr/kampus-disi-erisim/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link underline"
              >
                Kütüphane kampüs dışı erişim
              </a>
              . KDS şifresi{" "}
              <a
                href="https://kds.ankara.edu.tr/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link underline"
              >
                kds.ankara.edu.tr
              </a>{" "}
              adresinden alınır ya da değiştirilir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
