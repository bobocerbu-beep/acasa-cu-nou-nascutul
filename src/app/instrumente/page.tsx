import type { Metadata } from 'next';
import Link from 'next/link';
import { INSTRUMENTE } from './lista';

export const metadata: Metadata = {
  title: 'Instrumente',
  description: 'Calculatoare și jurnale pentru părinți: vârsta copilului, vârsta corectată, pierderea ponderală, mese, scutece, greutate, calendar.',
};

export default function Instrumente() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Instrumente</h1>
      <p className="mt-3 max-w-[62ch] text-lg text-gri">
        Datele introduse se păstrează doar pe dispozitivul dumneavoastră. Instrumentele sunt orientative: nu pun diagnostice, nu
        calculează doze și nu recomandă tratamente.
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {INSTRUMENTE.map((i) => (
          <li key={i.id}>
            <Link href={`/instrumente/${i.id}`} className="flex h-full flex-col rounded-[var(--radius-card)] border border-linie p-5 hover:border-salvie">
              <span className="font-display text-xl">{i.titlu}</span>
              <span className="mt-1 text-[15px] text-gri">{i.descriere}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
