import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { indexCautare } from '@/lib/continut';
import { cauta } from '@/lib/continut-parser';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Căutare', robots: { index: false } };

export default async function Cautare({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const interogare = q.slice(0, 100);
  const rezultate = interogare ? cauta(await indexCautare(), interogare) : [];
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Căutare</h1>
      <form action="/cauta" role="search" className="mt-5 flex gap-2">
        <label htmlFor="q" className="sr-only">Termeni de căutat</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gri" aria-hidden="true" />
          <input id="q" name="q" type="search" defaultValue={interogare} className="h-12 w-full rounded-2xl border border-linie bg-fundal pl-12 pr-4 text-base" />
        </div>
        <button className="h-12 rounded-2xl bg-salvie-inchis px-5 font-semibold text-white">Caută</button>
      </form>
      {interogare && (
        <p className="mt-4 text-gri" role="status">
          {rezultate.length ? `${rezultate.length} rezultate pentru „${interogare}”` : `Niciun rezultat pentru „${interogare}”. Încercați un cuvânt mai simplu.`}
        </p>
      )}
      <ul className="mt-4 grid gap-3">
        {rezultate.map((r) => (
          <li key={`${r.slug}#${r.ancora}`}>
            <Link href={`/articole/${r.slug}#${r.ancora}`} className="block rounded-2xl border border-linie p-4 hover:border-salvie">
              <span className="text-sm text-gri">{r.titluArticol}</span>
              <span className="mt-0.5 block font-display text-lg">{r.titlu}</span>
              <span className="mt-1 block text-[15px] text-gri">{r.fragment}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 rounded-xl bg-alarma-fundal p-4 text-alarma">
        Căutați un simptom grav? Consultați <Link href="/semne-de-alarma" className="font-semibold underline">semnele de alarmă</Link> sau sunați la 112.
      </p>
    </div>
  );
}
