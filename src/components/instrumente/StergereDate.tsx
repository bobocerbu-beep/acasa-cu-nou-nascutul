'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { stergeTot } from '@/lib/stocare-locala';

export function StergereDate() {
  const [confirmare, setConfirmare] = useState(false);
  const [rezultat, setRezultat] = useState<string>('');
  return (
    <div className="grid gap-3">
      {!confirmare ? (
        <button type="button" onClick={() => setConfirmare(true)} className="inline-flex min-h-12 w-fit items-center gap-2 rounded-xl border border-alarma/40 px-5 font-semibold text-alarma">
          <Trash2 className="h-5 w-5" aria-hidden="true" /> Șterge toate datele mele de pe acest dispozitiv
        </button>
      ) : (
        <div className="rounded-xl border border-alarma/40 bg-alarma-fundal p-4">
          <p className="font-semibold">Sigur? Jurnalele, greutățile, data nașterii și listele bifate vor fi șterse definitiv.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-xl bg-alarma px-4 font-semibold text-white" onClick={() => { const n = stergeTot(); setRezultat(n ? `Au fost șterse ${n} înregistrări.` : 'Nu existau date salvate.'); setConfirmare(false); }}>
              Da, șterge tot
            </button>
            <button type="button" className="min-h-11 rounded-xl border border-linie px-4 font-semibold" onClick={() => setConfirmare(false)}>Renunță</button>
          </div>
        </div>
      )}
      {rezultat && <p role="status" className="text-salvie-inchis">{rezultat}</p>}
    </div>
  );
}
