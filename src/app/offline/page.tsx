import Link from 'next/link';

export const metadata = { title: 'Fără conexiune', robots: { index: false } };

export default function Offline() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-12 sm:px-6">
      <h1 className="text-4xl">Sunteți offline</h1>
      <p className="mt-4 text-lg text-gri">
        Pagina cerută nu a fost salvată pe acest dispozitiv. Paginile deschise anterior și semnele de alarmă sunt disponibile și fără
        internet.
      </p>
      <div className="mt-6 rounded-2xl bg-alarma-fundal p-5 text-alarma">
        <p className="font-semibold">În caz de urgență sunați la 112. Apelul funcționează și fără internet.</p>
        <Link href="/semne-de-alarma" className="mt-2 inline-block font-semibold underline">Semnele de alarmă</Link>
      </div>
    </div>
  );
}
