import { requireMember } from '@/lib/auth/dal';
import { SayfaBasligi } from '@/components/ui';
import { YardimSohbeti } from './YardimSohbeti';

export default async function Page() {
  await requireMember();

  return (
    <div className="space-y-6">
      <SayfaBasligi baslik="Yardım" aciklama="Kılavuzlardaki bilgiye göre cevap verir." />
      <YardimSohbeti />
    </div>
  );
}
