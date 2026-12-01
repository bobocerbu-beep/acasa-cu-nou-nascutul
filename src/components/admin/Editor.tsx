'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ETICHETE_STATUS,
  imparteSectiuni,
  parseazaArticol,
  poateFiPublicat,
  serializeazaAntet,
  type Antet,
  type Status,
} from '@/lib/continut-parser';
import type { Versiune } from '@/lib/editorial';

interface Props {
  slug: string;
  sursaInitiala: string;
  statusCurent: Status;
  tranzitii: Status[];
  versiuni: Versiune[];
  referinte: { cheie: string; eticheta: string; verificat: boolean }[];
}

const OBLIGATORII = ['rezumat', 'normal', 'actiune', 'evitat', 'medic', 'urgent', 'faq'] as const;
const inp = 'h-11 w-full rounded-xl border border-linie bg-fundal px-3 text-base';

export function Editor({ slug, sursaInitiala, statusCurent, tranzitii, versiuni, referinte }: Props) {
  const router = useRouter();
  const initial = useMemo(() => parseazaArticol(sursaInitiala, slug), [sursaInitiala, slug]);
  const [antet, setAntet] = useState<Antet>(initial.antet);
  const [corp, setCorp] = useState(initial.corp);
  const [mesaj, setMesaj] = useState<{ tip: 'ok' | 'eroare'; text: string } | null>(null);
  const [vizualizare, setVizualizare] = useState<{ fisier: string; sursa: string } | null>(null);
  const [salvare, setSalvare] = useState(false);

  const set = <K extends keyof Antet>(k: K, v: Antet[K]) => setAntet((a) => ({ ...a, [k]: v }));
  const tipuri = new Set(imparteSectiuni(corp).map((s) => s.tip));
  const lipsa = OBLIGATORII.filter((t) => !tipuri.has(t));
  const publicare = poateFiPublicat(antet);
  const caractereInterzise = /[<{}]/.test(corp);

  async function salveaza(extra?: { restaurareDin: string }) {
    setSalvare(true);
    setMesaj(null);
    const r = await fetch(`/api/admin/articole/${slug}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(extra ?? { sursa: serializeazaAntet(antet) + '\n' + corp }),
    });
    const d = (await r.json().catch(() => ({}))) as { eroare?: string; antet?: Antet };
    setSalvare(false);
    if (r.ok) {
      setMesaj({ tip: 'ok', text: `Salvat. Versiunea ${d.antet?.versiune}.` });
      router.refresh();
    } else setMesaj({ tip: 'eroare', text: d.eroare ?? 'Eroare la salvare.' });
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid content-start gap-4">
        <label className="grid gap-1 font-medium">Titlu<input className={inp} value={antet.titlu} onChange={(e) => set('titlu', e.target.value)} /></label>
        <label className="grid gap-1 font-medium">Rezumat<textarea className={`${inp} h-auto min-h-20 py-2`} value={antet.rezumat} onChange={(e) => set('rezumat', e.target.value)} /></label>
        <label className="grid gap-1 font-medium">
          Conținut (Markdown / MDX)
          <span className="text-sm font-normal text-gri">
            Structură: ## Pe scurt, ## Ce trebuie să știți (### subiecte), ## Ce este normal, ## Ce pot face părinții, ## Ce trebuie evitat,
            ## Când contactați medicul, ## Când este nevoie de evaluare urgentă, ## Întrebări frecvente (### întrebări).
          </span>
          <textarea className="min-h-[60vh] w-full rounded-xl border border-linie bg-fundal p-3 font-mono text-[14px] leading-relaxed" value={corp} onChange={(e) => setCorp(e.target.value)} spellCheck lang="ro" />
        </label>
        {lipsa.length > 0 && <p className="rounded-xl bg-atentie-fundal p-3 text-atentie">Lipsesc secțiunile obligatorii: {lipsa.join(', ')}.</p>}
        {caractereInterzise && <p className="rounded-xl bg-alarma-fundal p-3 text-alarma">Textul conține caracterele {'<'} {'{'} {'}'}, care nu sunt permise în MDX.</p>}
      </div>

      <aside className="grid content-start gap-4">
        <div className="grid gap-3 rounded-2xl border border-linie p-4">
          <label className="grid gap-1 text-sm font-medium">
            Status
            <select className={inp} value={antet.status} onChange={(e) => set('status', e.target.value as Status)}>
              {[statusCurent, ...tranzitii].map((s) => <option key={s} value={s}>{ETICHETE_STATUS[s]}</option>)}
            </select>
          </label>
          {antet.status === 'publicat' && !publicare.ok && <p className="text-sm text-alarma">{publicare.motiv}</p>}
          <label className="grid gap-1 text-sm font-medium">Autor<input className={inp} value={antet.autor} onChange={(e) => set('autor', e.target.value)} /></label>
          <label className="grid gap-1 text-sm font-medium">Evaluator medical<input className={inp} value={antet.evaluator} onChange={(e) => set('evaluator', e.target.value)} /></label>
          <label className="grid gap-1 text-sm font-medium">Aprobat de (medic autorizat)<input className={inp} value={antet.aprobatDe ?? ''} onChange={(e) => set('aprobatDe', e.target.value || undefined)} /></label>
          <label className="grid gap-1 text-sm font-medium">Data aprobării<input type="date" className={inp} value={antet.aprobatLa ?? ''} onChange={(e) => set('aprobatLa', e.target.value || undefined)} /></label>
          <label className="grid gap-1 text-sm font-medium">Revizuire până la<input type="date" className={inp} value={antet.revizuireLa} onChange={(e) => set('revizuireLa', e.target.value)} /></label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(antet.necesitaVerificareSpecialist)} onChange={(e) => set('necesitaVerificareSpecialist', e.target.checked)} />
            Necesită verificare de specialist
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm font-medium">Categorie<input className={inp} value={antet.categorie} onChange={(e) => set('categorie', e.target.value)} /></label>
            <label className="grid gap-1 text-sm font-medium">Ordine<input type="number" className={inp} value={antet.ordine} onChange={(e) => set('ordine', Number(e.target.value))} /></label>
          </div>
          <label className="grid gap-1 text-sm font-medium">Pictogramă (Lucide)<input className={inp} value={antet.pictograma} onChange={(e) => set('pictograma', e.target.value)} /></label>
          <button type="button" disabled={salvare || caractereInterzise} onClick={() => salveaza()} className="min-h-12 rounded-xl bg-salvie-inchis font-semibold text-white disabled:opacity-50">
            {salvare ? 'Se salvează…' : 'Salvează versiune nouă'}
          </button>
          {mesaj && <p role="status" className={mesaj.tip === 'ok' ? 'text-salvie-inchis' : 'text-alarma'}>{mesaj.text}</p>}
        </div>

        <fieldset className="rounded-2xl border border-linie p-4">
          <legend className="px-1 text-sm font-semibold">Referințe</legend>
          <div className="grid max-h-72 gap-2 overflow-y-auto text-sm">
            {referinte.map((r) => (
              <label key={r.cheie} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={antet.surse.includes(r.cheie)}
                  onChange={(e) => set('surse', e.target.checked ? [...antet.surse, r.cheie] : antet.surse.filter((x) => x !== r.cheie))}
                />
                <span>{r.eticheta}{!r.verificat && <em className="text-atentie"> (neverificată)</em>}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="rounded-2xl border border-linie p-4">
          <p className="text-sm font-semibold">Versiuni anterioare ({versiuni.length})</p>
          <ul className="mt-2 grid gap-1 text-sm">
            {versiuni.slice(0, 20).map((v) => (
              <li key={v.fisier} className="flex items-center gap-2">
                <span className="flex-1 tabular-nums">{v.data.slice(0, 10)} · v{v.versiune} · {v.status}</span>
                <button
                  type="button"
                  className="underline"
                  onClick={async () => {
                    const r = await fetch(`/api/admin/articole/${slug}?versiune=${encodeURIComponent(v.fisier)}`);
                    const d = (await r.json()) as { sursa?: string };
                    if (d.sursa) setVizualizare({ fisier: v.fisier, sursa: d.sursa });
                  }}
                >
                  Vezi
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {vizualizare && (
        <div role="dialog" aria-modal="true" aria-label="Versiune anterioară" className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="grid max-h-[90vh] w-full max-w-3xl grid-rows-[auto_1fr_auto] gap-3 rounded-2xl bg-fundal p-5">
            <p className="font-semibold">{vizualizare.fisier}</p>
            <pre className="overflow-auto whitespace-pre-wrap rounded-xl bg-crem p-3 text-[13px]">{vizualizare.sursa}</pre>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="min-h-11 rounded-xl bg-salvie-inchis px-4 font-semibold text-white" onClick={async () => { await salveaza({ restaurareDin: vizualizare.fisier }); setVizualizare(null); }}>
                Restaurează ca versiune nouă
              </button>
              <button type="button" className="min-h-11 rounded-xl border border-linie px-4" onClick={() => setVizualizare(null)}>Închide</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
