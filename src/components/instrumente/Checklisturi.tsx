'use client';

import { useLocal } from '@/lib/stocare-locala';
import { clsButonSecundar, NotaLocala } from './ui';

export interface Lista {
  id: string;
  titlu: string;
  descriere: string;
  elemente: string[];
}

function ListaBifabila({ lista }: { lista: Lista }) {
  const [bifate, setBifate] = useLocal<number[]>(`checklist-${lista.id}`, []);
  const facut = bifate.length;
  return (
    <section aria-labelledby={`cl-${lista.id}`} className="rounded-[var(--radius-card)] border border-linie p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`cl-${lista.id}`} className="text-2xl">{lista.titlu}</h2>
        <p className="tabular-nums text-gri">{facut} din {lista.elemente.length}</p>
      </div>
      <p className="mt-1 text-gri">{lista.descriere}</p>
      <div className="mt-3 h-1.5 rounded-full bg-crem" aria-hidden="true">
        <div className="h-full rounded-full bg-salvie" style={{ width: `${(facut / lista.elemente.length) * 100}%` }} />
      </div>
      <ul className="mt-4 grid gap-1">
        {lista.elemente.map((e, i) => {
          const id = `cl-${lista.id}-${i}`;
          const ok = bifate.includes(i);
          return (
            <li key={id}>
              <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-2 py-2 hover:bg-crem">
                <input
                  id={id}
                  type="checkbox"
                  checked={ok}
                  onChange={() => setBifate((b) => (b.includes(i) ? b.filter((x) => x !== i) : [...b, i]))}
                  className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-salvie-inchis)]"
                />
                <span className={ok ? 'text-gri line-through' : ''}>{e}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {facut > 0 && (
        <button type="button" className={`${clsButonSecundar} mt-3`} onClick={() => setBifate([])}>Debifează tot</button>
      )}
    </section>
  );
}

export function Checklisturi({ liste }: { liste: Lista[] }) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {liste.map((l) => <ListaBifabila key={l.id} lista={l} />)}
      </div>
      <NotaLocala />
    </div>
  );
}
