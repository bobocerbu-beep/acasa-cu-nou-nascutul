'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const inp = 'h-11 w-full rounded-xl border border-linie bg-fundal px-3 text-base';

export function FormularSursa() {
  const router = useRouter();
  const [mesaj, setMesaj] = useState('');
  return (
    <form
      className="grid gap-3 rounded-2xl border border-linie p-4 md:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const r = await fetch('/api/admin/surse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...Object.fromEntries(f.entries()), verificat: f.get('verificat') === 'on' }),
        });
        const d = (await r.json()) as { eroare?: string };
        setMesaj(r.ok ? 'Referința a fost salvată (o cheie existentă este actualizată).' : d.eroare ?? 'Eroare');
        if (r.ok) router.refresh();
      }}
    >
      <p className="font-semibold md:col-span-2">Adaugă sau actualizează o referință</p>
      <label className="grid gap-1 text-sm">Cheie (ex. aap-somn-2022)<input name="cheie" required className={inp} /></label>
      <label className="grid gap-1 text-sm">Organizație<input name="org" required className={inp} /></label>
      <label className="grid gap-1 text-sm md:col-span-2">Titlu complet (autori, revistă, an)<input name="titlu" required className={inp} /></label>
      <label className="grid gap-1 text-sm">Link (https, DOI preferat)<input name="url" type="url" required className={inp} /></label>
      <label className="grid gap-1 text-sm">An<input name="an" type="number" className={inp} /></label>
      <label className="grid gap-1 text-sm md:col-span-2">Notă<input name="nota" className={inp} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="verificat" /> Am verificat linkul și ediția curentă</label>
      <button className="min-h-11 rounded-xl bg-salvie-inchis px-4 font-semibold text-white md:justify-self-end">Salvează</button>
      {mesaj && <p role="status" className="md:col-span-2">{mesaj}</p>}
    </form>
  );
}
