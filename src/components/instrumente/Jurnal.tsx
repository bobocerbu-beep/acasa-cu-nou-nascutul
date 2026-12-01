'use client';

import { useMemo, useState } from 'react';
import { Baby, Droplet, Milk, Trash2, Undo2 } from 'lucide-react';
import { evaluareScutece, reperScutece, varstaCopil } from '@/lib/calculatoare';
import { useLocal } from '@/lib/stocare-locala';
import { Mesaj, NotaLocala, NotaNediagnostic, Panou, clsButonSecundar, clsInput } from './ui';

type TipIntrare = 'san-stang' | 'san-drept' | 'biberon-lapte-matern' | 'biberon-formula' | 'scutec-ud' | 'scaun';

interface Intrare {
  id: string;
  tip: TipIntrare;
  ora: string; // ISO
  durataMin?: number;
  ml?: number;
  nota?: string;
}

const ETICHETE: Record<TipIntrare, string> = {
  'san-stang': 'Sân stâng',
  'san-drept': 'Sân drept',
  'biberon-lapte-matern': 'Biberon – lapte matern',
  'biberon-formula': 'Biberon – formulă',
  'scutec-ud': 'Scutec ud',
  scaun: 'Scaun',
};

function cheieZi(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function ora(iso: string) {
  return new Date(iso).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
}

export function Jurnal() {
  const [intrari, setIntrari] = useLocal<Intrare[]>('jurnal', []);
  const [dn] = useLocal<string>('data-nasterii', '');
  const [durata, setDurata] = useState('');
  const [ml, setMl] = useState('');
  const [ultimaStearsa, setUltimaStearsa] = useState<Intrare | null>(null);

  const azi = cheieZi(new Date().toISOString());
  const deAzi = useMemo(() => intrari.filter((i) => cheieZi(i.ora) === azi), [intrari, azi]);
  const nr = (t: TipIntrare[]) => deAzi.filter((i) => t.includes(i.tip)).length;
  const mese = nr(['san-stang', 'san-drept', 'biberon-lapte-matern', 'biberon-formula']);
  const ude = nr(['scutec-ud']);
  const scaune = nr(['scaun']);

  const varsta = dn ? varstaCopil(dn) : null;
  const ziua = varsta?.ok ? varsta.valoare.ziuaDeViata : null;
  const reper = ziua ? reperScutece(ziua) : null;
  const stare = ziua ? evaluareScutece(ziua, ude, false) : null;

  function adauga(tip: TipIntrare) {
    const i: Intrare = { id: crypto.randomUUID(), tip, ora: new Date().toISOString() };
    if (tip.startsWith('san') && Number(durata) > 0) i.durataMin = Math.min(Number(durata), 180);
    if (tip.startsWith('biberon') && Number(ml) > 0) i.ml = Math.min(Number(ml), 400);
    setIntrari((a) => [i, ...a].slice(0, 2000));
    setDurata('');
    setMl('');
  }
  function sterge(id: string) {
    const x = intrari.find((i) => i.id === id) ?? null;
    setUltimaStearsa(x);
    setIntrari((a) => a.filter((i) => i.id !== id));
  }

  const zile = useMemo(() => {
    const m = new Map<string, Intrare[]>();
    for (const i of intrari) m.set(cheieZi(i.ora), [...(m.get(cheieZi(i.ora)) ?? []), i]);
    return [...m.entries()].slice(0, 14);
  }, [intrari]);

  const btn = 'flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-linie bg-fundal px-2 text-[15px] font-semibold hover:border-salvie';

  return (
    <div className="grid gap-6">
      <div className="grid gap-3 sm:grid-cols-3" aria-live="polite">
        <Panou><p className="text-gri">Mese azi</p><p className="font-display text-5xl">{mese}</p><p className="text-sm text-gri">orientativ 8–12 sau mai multe</p></Panou>
        <Panou><p className="text-gri">Scutece ude azi</p><p className="font-display text-5xl">{ude}</p><p className="text-sm text-gri">{reper ? `reper pentru ziua ${ziua}: cel puțin ${reper.ude}` : 'adăugați data nașterii pentru reper'}</p></Panou>
        <Panou><p className="text-gri">Scaune azi</p><p className="font-display text-5xl">{scaune}</p><p className="text-sm text-gri">{reper ? `${reper.descriereScaun}, cel puțin ${reper.scaune}` : ''}</p></Panou>
      </div>
      {stare === 'zi-in-curs' && reper && (
        <Mesaj nivel="info">Ziua nu s-a încheiat. Reperul pentru ziua {ziua} este de cel puțin {reper.ude} scutece ude în 24 de ore.</Mesaj>
      )}

      <Panou>
        <h2 className="text-xl">Adaugă acum</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm text-gri" htmlFor="durata">Durata alăptării (minute, opțional)
            <input id="durata" type="number" inputMode="numeric" className={clsInput} value={durata} onChange={(e) => setDurata(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm text-gri" htmlFor="ml">Cantitate biberon (ml, opțional)
            <input id="ml" type="number" inputMode="numeric" className={clsInput} value={ml} onChange={(e) => setMl(e.target.value)} />
          </label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(ETICHETE) as TipIntrare[]).map((t) => (
            <button key={t} type="button" className={btn} onClick={() => adauga(t)}>
              {t.startsWith('san') ? <Baby className="h-5 w-5 text-salvie-inchis" aria-hidden="true" /> : t.startsWith('biberon') ? <Milk className="h-5 w-5 text-salvie-inchis" aria-hidden="true" /> : <Droplet className="h-5 w-5 text-salvie-inchis" aria-hidden="true" />}
              {ETICHETE[t]}
            </button>
          ))}
        </div>
        {ultimaStearsa && (
          <button type="button" className={`${clsButonSecundar} mt-3`} onClick={() => { setIntrari((a) => [ultimaStearsa, ...a]); setUltimaStearsa(null); }}>
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Anulează ștergerea
          </button>
        )}
      </Panou>

      <section aria-labelledby="istoric">
        <h2 id="istoric" className="text-xl">Istoric (ultimele 14 zile)</h2>
        {!zile.length && <p className="mt-2 text-gri">Nicio înregistrare încă.</p>}
        <div className="mt-3 grid gap-4">
          {zile.map(([zi, lista]) => (
            <Panou key={zi}>
              <h3 className="font-sans font-semibold">{new Date(zi + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
              <ul className="mt-2 divide-y divide-linie">
                {lista.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 py-2">
                    <span className="w-14 tabular-nums text-gri">{ora(i.ora)}</span>
                    <span className="flex-1">{ETICHETE[i.tip]}{i.durataMin ? ` · ${i.durataMin} min` : ''}{i.ml ? ` · ${i.ml} ml` : ''}</span>
                    <button type="button" onClick={() => sterge(i.id)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gri hover:bg-crem" aria-label={`Șterge ${ETICHETE[i.tip]} de la ${ora(i.ora)}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </Panou>
          ))}
        </div>
      </section>
      <NotaLocala />
      <NotaNediagnostic />
    </div>
  );
}
