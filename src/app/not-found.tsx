import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-12 sm:px-6">
      <h1 className="text-4xl">Pagina nu a fost găsită</h1>
      <p className="mt-4 text-lg text-gri">Este posibil ca materialul să fi fost mutat sau să nu fie încă publicat.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="rounded-xl bg-salvie-inchis px-5 py-3 font-semibold text-white">Pagina principală</Link>
        <Link href="/semne-de-alarma" className="rounded-xl border border-alarma/40 px-5 py-3 font-semibold text-alarma">Semne de alarmă</Link>
      </div>
    </div>
  );
}
