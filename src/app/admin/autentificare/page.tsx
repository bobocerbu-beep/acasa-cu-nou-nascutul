'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function Autentificare() {
  const router = useRouter();
  const [eroare, setEroare] = useState('');
  const [trimite, setTrimite] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEroare('');
    setTrimite(true);
    const f = new FormData(e.currentTarget);
    const r = await fetch('/api/admin/autentificare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utilizator: f.get('utilizator'), parola: f.get('parola') }),
    });
    setTrimite(false);
    if (r.ok) router.replace('/admin');
    else setEroare(((await r.json().catch(() => ({}))) as { eroare?: string }).eroare ?? 'Eroare la autentificare.');
  }

  return (
    <div className="mx-auto max-w-sm px-4 pt-16">
      <h1 className="text-3xl">Administrare</h1>
      <p className="mt-2 text-gri">Acces rezervat echipei editoriale.</p>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4">
        <label className="grid gap-1.5 font-medium" htmlFor="utilizator">
          Utilizator
          <input id="utilizator" name="utilizator" autoComplete="username" required className="h-12 rounded-xl border border-linie bg-fundal px-3.5 text-base" />
        </label>
        <label className="grid gap-1.5 font-medium" htmlFor="parola">
          Parolă
          <input id="parola" name="parola" type="password" autoComplete="current-password" required className="h-12 rounded-xl border border-linie bg-fundal px-3.5 text-base" />
        </label>
        {eroare && <p role="alert" className="rounded-xl bg-alarma-fundal p-3 text-alarma">{eroare}</p>}
        <button disabled={trimite} className="min-h-12 rounded-xl bg-salvie-inchis font-semibold text-white disabled:opacity-50">
          {trimite ? 'Se verifică…' : 'Intră'}
        </button>
      </form>
    </div>
  );
}
