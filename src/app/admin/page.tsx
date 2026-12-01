import Link from 'next/link';
import { redirect } from 'next/navigation';
import { NavAdmin } from '@/components/admin/NavAdmin';
import { ArticolNou } from '@/components/admin/ArticolNou';
import { sesiuneCurenta } from '@/lib/api-admin';
import { toateArticolele } from '@/lib/continut';
import { ETICHETE_STATUS, STATUSURI, necesitaRevizuire, type Status } from '@/lib/continut-parser';

export const dynamic = 'force-dynamic';

const CULOARE: Record<Status, string> = {
  ciorna: 'bg-crem text-gri',
  'in-evaluare': 'bg-atentie-fundal text-atentie',
  aprobat: 'bg-salvie-deschis text-salvie-inchis',
  publicat: 'bg-salvie-inchis text-white',
  arhivat: 'bg-crem text-gri line-through',
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string; revizuire?: string }> }) {
  const sesiune = await sesiuneCurenta();
  if (!sesiune) redirect('/admin/autentificare');
  const { status, revizuire } = await searchParams;
  const azi = new Date().toISOString().slice(0, 10);
  const toate = (await toateArticolele()).map((a) => ({ a, motive: necesitaRevizuire(a.antet, azi) }));
  const lista = toate
    .filter(({ a }) => !status || a.antet.status === status)
    .filter(({ motive }) => !revizuire || motive.length > 0);
  const numar = (s: Status) => toate.filter(({ a }) => a.antet.status === s).length;

  return (
    <>
      <NavAdmin utilizator={sesiune.utilizator} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">Articole</h1>
        <ArticolNou />
      </div>
      <nav aria-label="Filtre" className="mt-4 flex flex-wrap gap-2 text-[15px]">
        <Link href="/admin" className={`rounded-full border px-3 py-1.5 ${!status && !revizuire ? 'border-antracit' : 'border-linie'}`}>Toate ({toate.length})</Link>
        {STATUSURI.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className={`rounded-full border px-3 py-1.5 ${status === s ? 'border-antracit' : 'border-linie'}`}>
            {ETICHETE_STATUS[s]} ({numar(s)})
          </Link>
        ))}
        <Link href="/admin?revizuire=1" className={`rounded-full border px-3 py-1.5 ${revizuire ? 'border-antracit' : 'border-linie'}`}>
          Necesită atenție ({toate.filter((x) => x.motive.length).length})
        </Link>
      </nav>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-linie">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="bg-crem text-gri">
            <tr>
              <th className="px-4 py-3 font-medium">Articol</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Versiune</th>
              <th className="px-4 py-3 font-medium">Actualizat</th>
              <th className="px-4 py-3 font-medium">Revizuire</th>
              <th className="px-4 py-3 font-medium">Atenție</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linie">
            {lista.map(({ a, motive }) => (
              <tr key={a.antet.slug}>
                <td className="px-4 py-3">
                  <Link href={`/admin/articole/${a.antet.slug}`} className="font-semibold hover:text-salvie-inchis">{a.antet.categorie}. {a.antet.titlu}</Link>
                  <p className="text-sm text-gri">Evaluator: {a.antet.evaluator || '—'}</p>
                </td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-sm font-semibold ${CULOARE[a.antet.status]}`}>{ETICHETE_STATUS[a.antet.status]}</span></td>
                <td className="px-4 py-3 tabular-nums">{a.antet.versiune}</td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{a.antet.actualizat}</td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{a.antet.revizuireLa || '—'}</td>
                <td className="px-4 py-3 text-sm text-atentie">{motive.join('; ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
