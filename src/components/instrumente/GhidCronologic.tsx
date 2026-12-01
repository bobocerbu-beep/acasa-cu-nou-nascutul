'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baby, CalendarCheck, Droplets, Milk, Moon } from 'lucide-react';
import { perioadaPentruZile, varstaCopil } from '@/lib/calculatoare';
import { useLocal } from '@/lib/stocare-locala';
import { Camp, clsInput } from './ui';

export interface PerioadaGhidDate {
  id: string;
  eticheta: string;
  deLa: number;
  panaLa: number;
  alimentatie: string;
  scutece: string;
  somn: string;
  dezvoltare: string;
  controale: string;
  articole: string[];
}
export interface DateGhid {
  nota: string;
  perioade: PerioadaGhidDate[];
}

const RANDURI = [
  { k: 'alimentatie', t: 'Alimentație', i: Milk },
  { k: 'scutece', t: 'Scutece', i: Droplets },
  { k: 'somn', t: 'Somn', i: Moon },
  { k: 'dezvoltare', t: 'Dezvoltare', i: Baby },
  { k: 'controale', t: 'Controale medicale', i: CalendarCheck },
] as const;

export function GhidCronologic({ ghid, initial, titluri }: { ghid: DateGhid; initial?: string; titluri: Record<string, string> }) {
  const [id, setId] = useState(initial && ghid.perioade.some((p) => p.id === initial) ? initial : ghid.perioade[0].id);
  const [dataNasterii, setDataNasterii, gata] = useLocal<string>('data-nasterii', '');

  // Dacă părintele a salvat data nașterii, preselectăm perioada potrivită.
  useEffect(() => {
    if (!gata || initial || !dataNasterii) return;
    const v = varstaCopil(dataNasterii);
    if (v.ok) {
      const p = perioadaPentruZile(ghid.perioade, v.valoare.zile);
      if (p) setId(p.id);
    }
  }, [gata, dataNasterii, ghid.perioade, initial]);

  const p = ghid.perioade.find((x) => x.id === id) ?? ghid.perioade[0];

  return (
    <div className="mt-6">
      <div className="max-w-xs">
        <Camp id="dn-ghid" eticheta="Data nașterii (opțional)" ajutor="Selectează automat perioada potrivită. Se păstrează doar pe acest dispozitiv.">
          <input id="dn-ghid" type="date" className={clsInput} value={dataNasterii} onChange={(e) => setDataNasterii(e.target.value)} />
        </Camp>
      </div>

      <div role="tablist" aria-label="Vârsta copilului" className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {ghid.perioade.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={x.id === id}
            aria-controls="panou-ghid"
            onClick={() => setId(x.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 font-medium ${x.id === id ? 'border-salvie-inchis bg-salvie-inchis text-white' : 'border-linie bg-fundal'}`}
          >
            {x.eticheta}
          </button>
        ))}
      </div>

      <section id="panou-ghid" role="tabpanel" aria-label={p.eticheta} className="mt-4 rounded-[var(--radius-card)] border border-linie">
        <h2 className="border-b border-linie px-5 py-4 text-2xl">{p.eticheta}</h2>
        <dl className="divide-y divide-linie">
          {RANDURI.map(({ k, t, i: Icon }) => (
            <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
              <dt className="flex items-center gap-2 font-semibold">
                <Icon className="h-5 w-5 text-salvie-inchis" aria-hidden="true" /> {t}
              </dt>
              <dd className="text-[17px]">{p[k]}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2 border-t border-linie px-5 py-4">
          <span className="text-sm text-gri">Citiți mai mult:</span>
          {p.articole.filter((s) => titluri[s]).map((s) => (
            <Link key={s} href={`/articole/${s}`} className="text-sm font-semibold text-salvie-inchis underline">
              {titluri[s]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
