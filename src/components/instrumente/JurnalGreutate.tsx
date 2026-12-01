'use client';

import { useMemo, useState } from 'react';
import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from 'recharts';
import { Trash2 } from 'lucide-react';
import { diferentaZile, numarRo, parseData } from '@/lib/calculatoare';
import { curbePercentile, pozitieGreutate, type DateOMS, type Sex } from '@/lib/oms';
import { useLocal } from '@/lib/stocare-locala';
import { Camp, Mesaj, NotaLocala, Panou, clsButon, clsInput } from './ui';

interface Masurare { id: string; data: string; grame: number }

export function JurnalGreutate({ oms, verificat }: { oms: DateOMS; verificat: boolean }) {
  const [dn, setDn] = useLocal<string>('data-nasterii', '');
  const [sex, setSex] = useLocal<Sex>('sex', 'fete');
  const [masurari, setMasurari] = useLocal<Masurare[]>('greutati', []);
  const [data, setData] = useState('');
  const [grame, setGrame] = useState('');
  const [eroare, setEroare] = useState('');

  const nastere = parseData(dn);
  const curbe = useMemo(() => curbePercentile(oms, sex), [oms, sex]);
  const puncte = useMemo(() => {
    if (!nastere) return [];
    return masurari
      .map((m) => {
        const d = parseData(m.data);
        if (!d) return null;
        const zile = diferentaZile(nastere, d);
        return { ...m, zile, saptamana: zile / 7, kg: m.grame / 1000, poz: pozitieGreutate(oms, sex, zile, m.grame / 1000) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.zile >= 0)
      .sort((a, b) => a.zile - b.zile);
  }, [masurari, nastere, oms, sex]);

  function adauga() {
    setEroare('');
    const g = Number(grame);
    if (!parseData(data)) return setEroare('Alegeți data cântăririi.');
    if (!(g >= 400 && g <= 9000)) return setEroare('Greutatea trebuie să fie în grame, între 400 și 9000.');
    if (nastere && parseData(data)! < nastere) return setEroare('Data cântăririi este înaintea nașterii.');
    setMasurari((a) => [...a, { id: crypto.randomUUID(), data, grame: g }]);
    setGrame('');
  }

  const dateGrafic = curbe.map((c) => ({ saptamana: c.saptamana, ...c }));

  return (
    <div className="grid gap-6">
      {!verificat && (
        <Mesaj nivel="atentie">
          Curbele folosesc valorile OMS transcrise din tabelele oficiale (0–13 săptămâni). Înainte de publicare, un medic trebuie să
          confirme concordanța cu fișierul original OMS.
        </Mesaj>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Panou className="grid content-start gap-4">
          <Camp id="dn-g" eticheta="Data nașterii">
            <input id="dn-g" type="date" className={clsInput} value={dn} onChange={(e) => setDn(e.target.value)} />
          </Camp>
          <fieldset>
            <legend className="font-medium">Curbe OMS pentru</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(['fete', 'baieti'] as Sex[]).map((s) => (
                <label key={s} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border ${sex === s ? 'border-salvie-inchis bg-salvie-deschis font-semibold' : 'border-linie'}`}>
                  <input type="radio" name="sex" value={s} checked={sex === s} onChange={() => setSex(s)} className="sr-only" />
                  {s === 'fete' ? 'Fete' : 'Băieți'}
                </label>
              ))}
            </div>
          </fieldset>
          <Camp id="data-g" eticheta="Data cântăririi">
            <input id="data-g" type="date" className={clsInput} value={data} onChange={(e) => setData(e.target.value)} />
          </Camp>
          <Camp id="grame-g" eticheta="Greutatea (grame)" ajutor="Folosiți greutatea măsurată la cabinet.">
            <input id="grame-g" type="number" inputMode="numeric" className={clsInput} value={grame} onChange={(e) => setGrame(e.target.value)} />
          </Camp>
          <button type="button" className={clsButon} onClick={adauga}>Adaugă cântărirea</button>
          {eroare && <Mesaj nivel="atentie">{eroare}</Mesaj>}
          <NotaLocala />
        </Panou>

        <Panou>
          <h2 className="text-xl">Greutatea pe curbele OMS (0–13 săptămâni)</h2>
          <p className="mt-1 text-sm text-gri">Liniile reprezintă percentilele 3, 15, 50, 85 și 97. Interpretarea aparține medicului.</p>
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dateGrafic} margin={{ top: 8, right: 16, bottom: 20, left: 0 }}>
                <CartesianGrid stroke="var(--color-linie)" strokeDasharray="3 3" />
                <XAxis dataKey="saptamana" type="number" domain={[0, 13]} ticks={[0, 2, 4, 6, 8, 10, 12]} tickFormatter={(v) => `${v}`} label={{ value: 'săptămâni', position: 'insideBottom', offset: -10 }} stroke="var(--color-gri)" />
                <YAxis domain={[2, 9]} tickFormatter={(v) => `${v} kg`} width={52} stroke="var(--color-gri)" />
                <Tooltip formatter={(v) => `${numarRo(Number(v), 2)} kg`} labelFormatter={(l) => `săptămâna ${numarRo(Number(l), 1)}`} />
                <Legend verticalAlign="top" height={28} />
                <Line dataKey="p97" name="P97" dot={false} stroke="var(--color-salvie)" strokeOpacity={0.45} isAnimationActive={false} />
                <Line dataKey="p85" name="P85" dot={false} stroke="var(--color-salvie)" strokeOpacity={0.7} isAnimationActive={false} />
                <Line dataKey="p50" name="P50" dot={false} stroke="var(--color-salvie-inchis)" strokeWidth={2} isAnimationActive={false} />
                <Line dataKey="p15" name="P15" dot={false} stroke="var(--color-salvie)" strokeOpacity={0.7} isAnimationActive={false} />
                <Line dataKey="p3" name="P3" dot={false} stroke="var(--color-salvie)" strokeOpacity={0.45} isAnimationActive={false} />
                <Scatter name="Copilul" data={puncte.filter((p) => p.saptamana <= 13).map((p) => ({ saptamana: p.saptamana, kg: p.kg }))} dataKey="kg" fill="var(--color-antracit)" isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          {!nastere && <p className="mt-2 text-sm text-gri">Introduceți data nașterii pentru a plasa cântăririle pe grafic.</p>}
        </Panou>
      </div>

      {puncte.length > 0 && (
        <Panou>
          <h2 className="text-xl">Cântăriri</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead className="text-gri"><tr><th className="py-2 pr-3 font-medium">Data</th><th className="py-2 pr-3 font-medium">Vârsta</th><th className="py-2 pr-3 text-right font-medium">Greutate</th><th className="py-2 pr-3 text-right font-medium">Percentilă OMS</th><th /></tr></thead>
              <tbody className="divide-y divide-linie">
                {puncte.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 whitespace-nowrap">{p.data.split('-').reverse().join('.')}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{p.zile} zile</td>
                    <td className="py-2 pr-3 text-right tabular-nums whitespace-nowrap">{p.grame} g</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.poz ? `P${numarRo(p.poz.percentila, 0)}` : 'peste 13 săpt.'}</td>
                    <td className="py-2 text-right">
                      <button type="button" aria-label={`Șterge cântărirea din ${p.data}`} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gri hover:bg-crem" onClick={() => setMasurari((a) => a.filter((x) => x.id !== p.id))}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panou>
      )}
    </div>
  );
}

