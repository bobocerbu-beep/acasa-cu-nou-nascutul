import { redirect } from 'next/navigation';
import { NavAdmin } from '@/components/admin/NavAdmin';
import { FormularSursa } from '@/components/admin/FormularSursa';
import { sesiuneCurenta } from '@/lib/api-admin';
import { surse, toateArticolele } from '@/lib/continut';

export const dynamic = 'force-dynamic';

export default async function AdminSurse() {
  const sesiune = await sesiuneCurenta();
  if (!sesiune) redirect('/admin/autentificare');
  const [ref, articole] = await Promise.all([surse(), toateArticolele()]);
  const utilizare = (k: string) => articole.filter((a) => a.antet.surse.includes(k)).length;
  return (
    <>
      <NavAdmin utilizator={sesiune.utilizator} />
      <h1 className="mt-6 text-3xl">Referințe</h1>
      <p className="mt-2 text-gri">Marcați o referință drept verificată doar după ce ați deschis linkul și ați confirmat ediția curentă. Nu adăugați referințe neconsultate.</p>
      <div className="mt-6"><FormularSursa /></div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-linie">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="bg-crem text-gri"><tr><th className="px-4 py-3 font-medium">Cheie</th><th className="px-4 py-3 font-medium">Referință</th><th className="px-4 py-3 font-medium">Verificată</th><th className="px-4 py-3 font-medium">Folosită în</th></tr></thead>
          <tbody className="divide-y divide-linie">
            {Object.entries(ref).map(([k, r]) => (
              <tr key={k}>
                <td className="px-4 py-3 font-mono text-sm">{k}</td>
                <td className="px-4 py-3"><p className="font-semibold">{r.org}</p><p>{r.titlu}{r.an ? ` (${r.an})` : ''}</p><a className="break-all text-salvie-inchis underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.url}</a>{r.nota && <p className="text-sm text-gri">{r.nota}</p>}</td>
                <td className="px-4 py-3">{r.verificat ? 'Da' : <span className="text-atentie">Nu</span>}</td>
                <td className="px-4 py-3 tabular-nums">{utilizare(k)} articole</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
