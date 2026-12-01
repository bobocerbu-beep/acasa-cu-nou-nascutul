'use client';

import { Copy } from 'lucide-react';
import { useState } from 'react';
import { calendarPersonal, type EvenimentCalendar } from '@/lib/calculatoare';
import { useLocal } from '@/lib/stocare-locala';
import { Camp, Mesaj, NotaLocala, Panou, clsButonSecundar, clsInput } from './ui';

const CULORI: Record<string, string> = {
  vaccin: 'bg-salvie-deschis text-salvie-inchis',
  control: 'bg-crem text-antracit',
  screening: 'bg-crem text-antracit',
  atentie: 'bg-atentie-fundal text-atentie',
  administrativ: 'bg-crem text-gri',
  optional: 'bg-crem text-gri',
};
const ETICHETE: Record<string, string> = {
  vaccin: 'Vaccin', control: 'Control', screening: 'Screening', atentie: 'De verificat', administrativ: 'Acte', optional: 'Opțional',
};

export function CalendarPersonal({ evenimente, nota }: { evenimente: EvenimentCalendar[]; nota: string }) {
  const [dn, setDn] = useLocal<string>('data-nasterii', '');
  const [copiat, setCopiat] = useState(false);
  const r = dn ? calendarPersonal(dn, evenimente) : null;

  async function copiaza() {
    if (!r?.ok) return;
    const text = r.valoare.map((e) => `${e.dataText} – ${e.eticheta} (${e.unde})`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiat(true);
    } catch {
      setCopiat(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <Panou className="grid content-start gap-4">
        <Camp id="dn-cal" eticheta="Data nașterii">
          <input id="dn-cal" type="date" className={clsInput} value={dn} onChange={(e) => setDn(e.target.value)} />
        </Camp>
        <p className="text-sm text-gri">{nota}</p>
        <NotaLocala />
      </Panou>
      <div className="grid content-start gap-3">
        {!r && <Mesaj nivel="info">Introduceți data nașterii pentru a vedea datele orientative.</Mesaj>}
        {r && !r.ok && <Mesaj nivel="atentie">{r.eroare}</Mesaj>}
        {r?.ok && (
          <>
            <ol className="grid gap-2">
              {r.valoare.map((e) => (
                <li key={e.id} className={`grid grid-cols-[6.5rem_1fr] gap-3 rounded-2xl border border-linie p-4 ${e.stare === 'trecut' ? 'opacity-60' : ''}`}>
                  <div>
                    <p className="font-semibold tabular-nums whitespace-nowrap">{e.dataText}</p>
                    {e.stare === 'curand' && <p className="mt-1 text-sm font-semibold text-salvie-inchis">în curând</p>}
                  </div>
                  <div>
                    <p className="font-semibold">{e.eticheta}</p>
                    <p className="text-[15px] text-gri">{e.unde} · {e.detalii}</p>
                    <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${CULORI[e.tip] ?? 'bg-crem'}`}>{ETICHETE[e.tip] ?? e.tip}</span>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" onClick={copiaza} className={clsButonSecundar}>
              <Copy className="h-4 w-4" aria-hidden="true" /> {copiat ? 'Copiat' : 'Copiază lista'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
