'use client';

import { useState } from 'react';

export interface CuloareScaun {
  id: string;
  nume: string;
  hex: string;
  nivel: 'normal' | 'medic' | 'urgent';
  explicatie: string;
  atentie: string;
}

const NIVEL = {
  normal: { t: 'De obicei normal', c: 'bg-salvie-deschis text-salvie-inchis' },
  medic: { t: 'Discutați cu medicul', c: 'bg-atentie-fundal text-atentie' },
  urgent: { t: 'Medic în aceeași zi', c: 'bg-alarma-fundal text-alarma' },
};

/** Ghid vizual educațional. Nu acceptă fotografii și nu face interpretări automate. */
export function GhidCulori({ culori, nota }: { culori: CuloareScaun[]; nota: string }) {
  const [ales, setAles] = useState<string>(culori[0].id);
  const c = culori.find((x) => x.id === ales)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <p className="text-[15px] text-gri">{nota}</p>
        <div role="radiogroup" aria-label="Culoarea scaunului" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {culori.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={x.id === ales}
              onClick={() => setAles(x.id)}
              className={`grid gap-2 rounded-2xl border p-2 text-left text-sm ${x.id === ales ? 'border-antracit ring-2 ring-antracit' : 'border-linie'}`}
            >
              <span className="block h-16 rounded-xl border border-black/10" style={{ background: x.hex }} aria-hidden="true" />
              <span className="font-medium leading-snug">{x.nume}</span>
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="rounded-[var(--radius-card)] border border-linie p-6">
        <span className="block h-24 rounded-2xl border border-black/10" style={{ background: c.hex }} aria-hidden="true" />
        <h2 className="mt-4 text-2xl">{c.nume}</h2>
        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${NIVEL[c.nivel].c}`}>{NIVEL[c.nivel].t}</span>
        <p className="mt-3 text-[17px]">{c.explicatie}</p>
        {c.atentie && <p className="mt-2 font-medium">{c.atentie}</p>}
        <p className="mt-4 text-sm text-gri">
          Aceasta este o comparație vizuală orientativă. Dacă nu sunteți sigur ce culoare are scaunul sau copilul pare bolnav,
          arătați scutecul sau o fotografie medicului.
        </p>
      </div>
    </div>
  );
}
