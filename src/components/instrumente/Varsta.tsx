'use client';

import { useState } from 'react';
import { varstaCopil, varstaCorectata } from '@/lib/calculatoare';
import { useLocal } from '@/lib/stocare-locala';
import { Camp, Mesaj, NotaLocala, Panou, clsInput } from './ui';

export function Varsta() {
  const [dn, setDn] = useLocal<string>('data-nasterii', '');
  const [vgS, setVgS] = useLocal<string>('vg-saptamani', '');
  const [vgZ, setVgZ] = useState('0');

  const v = dn ? varstaCopil(dn) : null;
  const c = dn && vgS ? varstaCorectata(dn, Number(vgS), Number(vgZ)) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <Panou className="grid content-start gap-4">
        <Camp id="dn" eticheta="Data nașterii">
          <input id="dn" type="date" className={clsInput} value={dn} onChange={(e) => setDn(e.target.value)} />
        </Camp>
        <fieldset className="grid gap-1.5">
          <legend className="font-medium">Vârsta gestațională la naștere (pentru prematuri)</legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm text-gri" htmlFor="vgs">
              săptămâni
              <input id="vgs" type="number" inputMode="numeric" min={22} max={42} className={clsInput} value={vgS} onChange={(e) => setVgS(e.target.value)} placeholder="ex. 32" />
            </label>
            <label className="grid gap-1 text-sm text-gri" htmlFor="vgz">
              zile
              <input id="vgz" type="number" inputMode="numeric" min={0} max={6} className={clsInput} value={vgZ} onChange={(e) => setVgZ(e.target.value)} />
            </label>
          </div>
        </fieldset>
        <NotaLocala />
      </Panou>

      <div className="grid content-start gap-4" aria-live="polite">
        {!dn && <Mesaj nivel="info">Introduceți data nașterii pentru a vedea vârsta copilului.</Mesaj>}
        {v && !v.ok && <Mesaj nivel="atentie">{v.eroare}</Mesaj>}
        {v?.ok && (
          <Panou>
            <p className="text-gri">Vârsta copilului</p>
            <p className="font-display text-[clamp(2.25rem,6vw,3.5rem)] leading-none">{v.valoare.text}</p>
            <p className="mt-3 text-gri">
              Ziua de viață: <strong className="text-antracit">{v.valoare.ziuaDeViata}</strong> · {v.valoare.zile} zile de la naștere
            </p>
          </Panou>
        )}
        {c && !c.ok && <Mesaj nivel="atentie">{c.eroare}</Mesaj>}
        {c?.ok && (
          <Panou>
            {c.valoare.seAplica ? (
              <>
                <p className="text-gri">Vârsta corectată</p>
                <p className="font-display text-[clamp(1.75rem,5vw,2.75rem)] leading-tight">{c.valoare.textCorectata}</p>
                <p className="mt-3 text-gri">Vârsta postmenstruală: {c.valoare.textPostmenstruala}.</p>
                <p className="mt-3 text-[15px] text-gri">
                  Dezvoltarea și creșterea se evaluează după vârsta corectată, de obicei până la 2 ani. Vaccinurile se fac, de regulă,
                  după vârsta de la naștere. Urmați indicațiile echipei care vă urmărește copilul.
                </p>
              </>
            ) : (
              <p>Copilul s-a născut la termen (37 de săptămâni sau mai mult), deci vârsta corectată nu se folosește.</p>
            )}
          </Panou>
        )}
      </div>
    </div>
  );
}
