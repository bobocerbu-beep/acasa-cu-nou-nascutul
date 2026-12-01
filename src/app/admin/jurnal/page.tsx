import { redirect } from 'next/navigation';
import { NavAdmin } from '@/components/admin/NavAdmin';
import { sesiuneCurenta } from '@/lib/api-admin';
import { citesteJurnal } from '@/lib/editorial';

export const dynamic = 'force-dynamic';

export default async function Jurnal() {
  const sesiune = await sesiuneCurenta();
  if (!sesiune) redirect('/admin/autentificare');
  const j = await citesteJurnal(200);
  return (
    <>
      <NavAdmin utilizator={sesiune.utilizator} />
      <h1 className="mt-6 text-3xl">Jurnalul modificărilor</h1>
      {!j.length && <p className="mt-4 text-gri">Nicio modificare înregistrată.</p>}
      <ol className="mt-4 divide-y divide-linie rounded-2xl border border-linie">
        {j.map((i, k) => (
          <li key={k} className="grid gap-1 px-4 py-3 text-[15px] sm:grid-cols-[11rem_8rem_1fr]">
            <span className="tabular-nums text-gri">{i.data.replace('T', ' ').slice(0, 16)}</span>
            <span className="font-semibold">{i.utilizator}</span>
            <span>{i.slug}: {i.actiune} {i.detalii ?? ''}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
