'use client';

import { useState } from 'react';
import Link from 'next/link';
import { numarRo, pierderePonderala, varstaCopil } from '@/lib/calculatoare';
import { useLocal } from '@/lib/stocare-locala';
import { Camp, Mesaj, NotaNediagnostic, Panou, clsInput } from './ui';

export function PierderePonderala() {
  const [gN, setGN] = useLocal<string>('greutate-nastere', '');
  const [dn] = useLocal<string>('data-nasterii', '');
  const [gA, setGA] = useState('');

  const zi = dn ? varstaCopil(dn) : null;
  const r = gN && gA ? pierderePonderala(Number(gN), Number(gA), zi?.ok ? zi.valoare.ziuaDeViata : undefined) : null;
  const nivel = r?.ok ? ({ castig: 'ok', 'pana-la-7': 'ok', 'intre-7-si-10': 'atentie', 'peste-10': 'urgent' } as const)[r.valoare.categorie] : 'info';
  const latime = r?.ok ? Math.min(Math.max(r.valoare.procentPierdere, 0), 15) / 15 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <Panou className="grid content-start gap-4">
        <Camp id="gn" eticheta="Greutatea la naștere (grame)">
          <input id="gn" inputMode="numeric" type="number" min={400} max={7000} className={clsInput} value={gN} onChange={(e) => setGN(e.target.value)} placeholder="ex. 3450" />
        </Camp>
        <Camp id="ga" eticheta="Greutatea actuală (grame)" ajutor="Folosiți greutatea măsurată pe un cântar medical.">
          <input id="ga" inputMode="numeric" type="number" min={400} max={7000} className={clsInput} value={gA} onChange={(e) => setGA(e.target.value)} placeholder="ex. 3200" />
        </Camp>
        <NotaNediagnostic />
      </Panou>

      <div className="grid content-start gap-4">
        {!r && <Mesaj nivel="info">Introduceți cele două greutăți.</Mesaj>}
        {r && !r.ok && <Mesaj nivel="atentie">{r.eroare}</Mesaj>}
        {r?.ok && (
          <>
            <Panou>
              <p className="text-gri">{r.valoare.procentPierdere > 0 ? 'Pierdere față de naștere' : 'Câștig față de naștere'}</p>
              <p className="font-display text-[clamp(2.75rem,8vw,4.5rem)] leading-none">{numarRo(Math.abs(r.valoare.procentPierdere))}%</p>
              <p className="mt-2 text-gri">{Math.abs(r.valoare.diferentaGrame)} g</p>
              <div className="mt-5" aria-hidden="true">
                <div className="relative h-3 rounded-full bg-[linear-gradient(90deg,var(--color-salvie-deschis)_0_46.6%,var(--color-atentie-fundal)_46.6%_66.6%,var(--color-alarma-fundal)_66.6%)]">
                  <span className="absolute top-1/2 h-5 w-1.5 -translate-y-1/2 rounded bg-antracit" style={{ left: `calc(${latime * 100}% - 3px)` }} />
                </div>
                <div className="mt-1 flex justify-between text-xs text-gri">
                  <span>0%</span><span>7%</span><span>10%</span><span>15%</span>
                </div>
              </div>
            </Panou>
            <Mesaj nivel={nivel}>
              <p className="font-semibold">{r.valoare.mesaj}</p>
              {r.valoare.avertizari.map((a) => <p key={a} className="mt-1">{a}</p>)}
            </Mesaj>
            <p className="text-[15px] text-gri">
              Repere: majoritatea nou-născuților pierd până la 7–8% în primele zile și recuperează greutatea până la 10–14 zile. Vedeți{' '}
              <Link href="/articole/greutatea-si-dezvoltarea" className="underline">Greutatea și dezvoltarea</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
