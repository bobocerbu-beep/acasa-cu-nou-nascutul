import Link from 'next/link';
import { redirect } from 'next/navigation';
import { NavAdmin } from '@/components/admin/NavAdmin';
import { sesiuneCurenta } from '@/lib/api-admin';
import { toateArticolele } from '@/lib/continut';
import { extrageIntrebari } from '@/lib/continut-parser';

export const dynamic = 'force-dynamic';

export default async function AdminIntrebari() {
  const sesiune = await sesiuneCurenta();
  if (!sesiune) redirect('/admin/autentificare');
  const articole = await toateArticolele();
  return (
    <>
      <NavAdmin utilizator={sesiune.utilizator} />
      <h1 className="mt-6 text-3xl">Întrebări frecvente</h1>
      <p className="mt-2 text-gri">
        Întrebările se gestionează în secțiunea „## Întrebări frecvente” a fiecărui articol (fiecare întrebare este un titlu „###”).
        Biblioteca publică le adună automat, cu statusul articolului din care fac parte.
      </p>
      <div className="mt-6 grid gap-4">
        {articole.map((a) => {
          const q = extrageIntrebari(a);
          return (
            <section key={a.antet.slug} className="rounded-2xl border border-linie p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl">{a.antet.titlu}</h2>
                <Link href={`/admin/articole/${a.antet.slug}`} className="font-semibold text-salvie-inchis">Editează ({q.length})</Link>
              </div>
              <ul className="mt-2 list-disc pl-5 text-[15px]">{q.map((x) => <li key={x.intrebare}>{x.intrebare}</li>)}</ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
