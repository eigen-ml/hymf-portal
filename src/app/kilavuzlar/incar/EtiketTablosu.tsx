import { CodeBlock } from '@/components/CodeBlock';
import { ETIKETLER, incarAyristir, wikiBaglantisi, type IncarDosyasi } from '@/lib/kilavuz/incar';

const DOGRULANMADI = 'Doğrulanmadı';

/** INCAR dosyası olduğu gibi, altında etiket etiket tablo. */
export function IncarBolumu({ dosya }: { dosya: IncarDosyasi }) {
  const satirlar = incarAyristir(dosya.kod);
  return (
    <section className="space-y-3">
      <h3 className="text-base font-semibold text-ink">{dosya.baslik}</h3>
      <CodeBlock title="INCAR" language="text" code={dosya.kod} />
      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-sunken text-ink-2">
            <tr>
              <th className="px-3 py-2 font-medium">Etiket</th>
              <th className="px-3 py-2 font-medium">Ne işe yarar</th>
              <th className="px-3 py-2 font-medium">Bizim değerimiz</th>
              <th className="px-3 py-2 font-medium">VASP&apos;ın varsayılanı</th>
              <th className="px-3 py-2 font-medium">Wiki</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line align-top text-ink-2">
            {satirlar.map(({ etiket, deger }, i) => {
              const b = ETIKETLER[etiket];
              return (
                <tr key={`${etiket}-${i}`}>
                  <td className="px-3 py-2 font-mono font-semibold text-ink">{etiket}</td>
                  <td className="px-3 py-2">
                    {b?.ne ?? DOGRULANMADI}
                    {b?.not && <span className="mt-1 block text-ink-3">{b.not}</span>}
                  </td>
                  <td className="px-3 py-2 font-mono">{deger}</td>
                  <td className="px-3 py-2">{b?.varsayilan ?? DOGRULANMADI}</td>
                  <td className="px-3 py-2">
                    <a href={wikiBaglantisi(etiket)} target="_blank" rel="noopener noreferrer" className="text-link underline">
                      {etiket}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
