'use client';

import React, { useMemo, useState } from 'react';
import { Download, File, FileCode, Folder, Image as ImageIcon } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { buttonClass } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { PaketDosyasi } from '@/lib/kilavuz/paket';

type Dugum = { ad: string; yol: string; dosya?: PaketDosyasi; cocuklar: Dugum[] };

function agacKur(dosyalar: PaketDosyasi[]): Dugum {
  const kok: Dugum = { ad: '', yol: '', cocuklar: [] };
  for (const d of dosyalar) {
    let simdiki = kok;
    const parcalar = d.yol.split('/');
    parcalar.forEach((p, i) => {
      const yol = parcalar.slice(0, i + 1).join('/');
      let alt = simdiki.cocuklar.find((c) => c.ad === p);
      if (!alt) {
        alt = { ad: p, yol, cocuklar: [] };
        simdiki.cocuklar.push(alt);
      }
      if (i === parcalar.length - 1) alt.dosya = d;
      simdiki = alt;
    });
  }
  return kok;
}

function boyutMetni(b: number): string {
  return b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1).replace('.', ',')} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

function dilBul(d: PaketDosyasi): string {
  return d.yol.endsWith('.pl') ? 'perl' : 'bash';
}

function Dal({ dugum, secili, sec, derinlik }: { dugum: Dugum; secili: string; sec: (yol: string) => void; derinlik: number }) {
  if (dugum.dosya) {
    const d = dugum.dosya;
    const Ikon = d.tur === 'resim' ? ImageIcon : d.tur === 'metin' ? FileCode : File;
    return (
      <li>
        <button
          type="button"
          onClick={() => sec(d.yol)}
          aria-current={secili === d.yol ? 'true' : undefined}
          style={{ paddingLeft: `${0.5 + derinlik * 0.9}rem` }}
          className={cn(
            'flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left font-mono text-sm hover:bg-sunken',
            secili === d.yol ? 'bg-sunken font-semibold text-ink' : 'text-ink-2',
          )}
        >
          <Ikon className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{dugum.ad}</span>
          <span className="shrink-0 font-sans text-xs text-ink-3">{boyutMetni(d.boyut)}</span>
        </button>
      </li>
    );
  }
  return (
    <li>
      <div
        style={{ paddingLeft: `${0.5 + derinlik * 0.9}rem` }}
        className="flex items-center gap-2 py-1.5 pr-2 font-mono text-sm font-semibold text-ink"
      >
        <Folder className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
        {dugum.ad}/
      </div>
      <ul>
        {dugum.cocuklar.map((c) => (
          <Dal key={c.yol} dugum={c} secili={secili} sec={sec} derinlik={derinlik + 1} />
        ))}
      </ul>
    </li>
  );
}

/** hesap-betikleri.tar.gz'nin içi: solda dosya ağacı, sağda seçilen dosyanın içeriği. */
export function PaketGezgini({ dosyalar }: { dosyalar: PaketDosyasi[] }) {
  const agac = useMemo(() => agacKur(dosyalar), [dosyalar]);
  const [seciliYol, setSeciliYol] = useState(() => dosyalar.find((d) => d.tur === 'metin')?.yol ?? dosyalar[0]?.yol ?? '');
  const secili = dosyalar.find((d) => d.yol === seciliYol);
  const indirme = (yol: string) => `/kilavuzlar/paket?yol=${encodeURIComponent(yol)}&indir=1`;

  return (
    <div className="grid gap-4 md:grid-cols-[16rem_1fr]">
      <ul aria-label="Paketin dosya ağacı" className="max-h-96 overflow-auto rounded-md border border-line bg-surface py-1 md:max-h-[32rem]">
        {agac.cocuklar.map((c) => (
          <Dal key={c.yol} dugum={c} secili={seciliYol} sec={setSeciliYol} derinlik={0} />
        ))}
      </ul>

      <div className="min-w-0">
        {!secili ? (
          <p className="text-sm text-ink-3">Soldan bir dosya seç.</p>
        ) : secili.tur === 'metin' ? (
          <CodeBlock key={secili.yol} title={secili.yol} language={dilBul(secili)} code={(secili.icerik ?? '').trimEnd()} />
        ) : secili.tur === 'resim' ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/kilavuzlar/paket?yol=${encodeURIComponent(secili.yol)}`}
              alt={secili.yol}
              className="max-h-[32rem] max-w-full rounded-md border border-line"
            />
            <a href={indirme(secili.yol)} className={buttonClass({ variant: 'secondary' })}>
              <Download className="size-4" aria-hidden="true" /> İndir
            </a>
          </div>
        ) : (
          <div className="space-y-3 rounded-md border border-line bg-sunken p-4">
            <p className="font-mono text-sm font-semibold text-ink">{secili.yol}</p>
            <p className="text-sm text-ink-2">İkili dosya, burada gösterilmez. Boyut: {boyutMetni(secili.boyut)}.</p>
            <a href={indirme(secili.yol)} className={buttonClass({ variant: 'secondary' })}>
              <Download className="size-4" aria-hidden="true" /> İndir
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
