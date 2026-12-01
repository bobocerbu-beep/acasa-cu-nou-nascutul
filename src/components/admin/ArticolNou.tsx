'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ArticolNou() {
  const router = useRouter();
  const [deschis, setDeschis] = useState(false);
  const [eroare, setEroare] = useState('');
  if (!deschis)
    return (
      <button type="button" onClick={() => setDeschis(true)} className="min-h-11 rounded-xl bg-salvie-inchis px-4 font-semibold text-white">
        Articol nou
      </button>
    );
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const r = await fetch('/api/admin/articole', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ titlu: f.get('titlu'), categorie: f.get('categorie') }),
        });
        const d = (await r.json()) as { slug?: string; eroare?: string };
        if (r.ok && d.slug) router.push(`/admin/articole/${d.slug}`);
        else setEroare(d.eroare ?? 'Eroare');
      }}
    >
      <label className="grid gap-1 text-sm" htmlFor="titlu-nou">Titlu
        <input id="titlu-nou" name="titlu" required className="h-11 rounded-xl border border-linie bg-fundal px-3 text-base" />
      </label>
      <label className="grid gap-1 text-sm" htmlFor="cat-nou">Categorie
        <input id="cat-nou" name="categorie" maxLength={4} className="h-11 w-24 rounded-xl border border-linie bg-fundal px-3 text-base" />
      </label>
      <button className="min-h-11 rounded-xl bg-salvie-inchis px-4 font-semibold text-white">Creează ciorna</button>
      {eroare && <p role="alert" className="w-full text-alarma">{eroare}</p>}
    </form>
  );
}
