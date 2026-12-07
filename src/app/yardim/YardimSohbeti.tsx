"use client";

import React, { useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui";
import { CodeBlock } from "@/components/CodeBlock";

interface Mesaj {
  rol: "user" | "model";
  metin: string;
}

const ORNEKLER = [
  "Eduline'a nasıl bağlanırım?",
  "Relax hesabının INCAR'ı nasıl olmalı?",
  "walk_z ile walk_std farkı ne?",
  "TRUBA hesabı için ne yapmalıyım?",
];

/** Yanıttaki ``` çitlerini kod bloğuna çevirir, kalanı düz metin bırakır. */
function Govde({ metin }: { metin: string }) {
  const parcalar = metin.split(/```/);
  return (
    <>
      {parcalar.map((p, i) => {
        if (i % 2 === 1) {
          const satirlar = p
            .replace(/^[a-zA-Z0-9_-]*\n/, "")
            .replace(/\n$/, "");
          return <CodeBlock key={i} code={satirlar} />;
        }
        return p.trim() ? (
          <p key={i} className="whitespace-pre-wrap break-words">
            {p.trim()}
          </p>
        ) : null;
      })}
    </>
  );
}

/** panel: yüzen pencerede kullanılır. Mesajlar kayar, giriş kutusu altta sabit kalır. */
export function YardimSohbeti({ panel = false }: { panel?: boolean }) {
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [girdi, setGirdi] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [kalan, setKalan] = useState<string | null>(null);
  const son = useRef<HTMLDivElement>(null);

  async function gonder(soru: string) {
    const metin = soru.trim();
    if (!metin || bekliyor) return;
    setHata(null);
    setGirdi("");
    const onceki = [...mesajlar, { rol: "user" as const, metin }];
    setMesajlar([...onceki, { rol: "model", metin: "" }]);
    setBekliyor(true);
    try {
      const yanit = await fetch("/api/yardim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mesajlar: onceki }),
      });
      if (yanit.redirected)
        throw new Error("Oturumun kapanmış, yeniden giriş yap.");
      if (!yanit.ok || !yanit.body) {
        const veri = await yanit.json().catch(() => null);
        throw new Error(veri?.hata ?? "Bir sorun oluştu.");
      }
      setKalan(yanit.headers.get("X-Kalan-Hak"));
      const okuyucu = yanit.body.getReader();
      const cozucu = new TextDecoder();
      let toplam = "";
      for (;;) {
        const { done, value } = await okuyucu.read();
        if (done) break;
        toplam += cozucu.decode(value, { stream: true });
        setMesajlar([...onceki, { rol: "model", metin: toplam }]);
        son.current?.scrollIntoView({ block: "end" });
      }
    } catch (e) {
      setMesajlar(onceki);
      setHata(e instanceof Error ? e.message : "Bir sorun oluştu.");
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <div className={panel ? "flex h-full min-h-0 flex-col gap-3" : "space-y-4"}>
      <div
        className={
          panel ? "min-h-0 flex-1 space-y-4 overflow-y-auto" : "space-y-4"
        }
      >
        {mesajlar.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-ink-2">Örneğin:</p>
            <div className="flex flex-wrap gap-2">
              {ORNEKLER.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => gonder(o)}
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm text-ink hover:bg-sunken"
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3" aria-live="polite">
          {mesajlar.map((m, i) => (
            <div
              key={i}
              className={
                m.rol === "user"
                  ? "ml-auto max-w-[85%] rounded-lg bg-accent-soft p-3 text-sm text-accent-ink"
                  : "max-w-full space-y-2 rounded-lg border border-line bg-surface p-3 text-sm leading-relaxed text-ink-2"
              }
            >
              {m.rol === "user" ? (
                <p className="whitespace-pre-wrap break-words">{m.metin}</p>
              ) : m.metin ? (
                <Govde metin={m.metin} />
              ) : (
                <p className="text-ink-3">Yazıyor...</p>
              )}
            </div>
          ))}
          <div ref={son} />
        </div>

        {hata && (
          <p
            role="alert"
            className="rounded-lg border border-line bg-sunken p-3 text-sm text-ink"
          >
            {hata}
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          gonder(girdi);
        }}
        className="flex shrink-0 items-end gap-2"
      >
        <textarea
          value={girdi}
          onChange={(e) => setGirdi(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              gonder(girdi);
            }
          }}
          rows={2}
          maxLength={2000}
          placeholder="Sorunu yaz"
          aria-label="Sorunu yaz"
          className="min-h-12 flex-1 resize-y rounded-lg border border-line bg-surface p-3 text-sm text-ink"
        />
        <Button
          type="submit"
          variant="primary"
          disabled={bekliyor || !girdi.trim()}
          aria-label="Gönder"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
      <p className="shrink-0 text-xs text-ink-3">
        Cevaplar kılavuzlara dayanır ama yanlış olabilir. Emin değilsen
        Ata&apos;ya sor.
        {kalan !== null && ` Bugün ${kalan} sorun kaldı.`}
      </p>
    </div>
  );
}
