import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Phone } from 'lucide-react';
import { ArticolVizualizare } from '@/components/ArticolVizualizare';
import { citesteArticol, surse } from '@/lib/continut';
import { site } from '@/config/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Semne de alarmă',
  description: 'Când sunați imediat la 112 și când nou-născutul trebuie văzut de medic în aceeași zi.',
};

export default async function SemneDeAlarma() {
  // Pagina de urgență este afișată întotdeauna, indiferent de status, cu bannerul corespunzător.
  const articol = await citesteArticol('semne-de-alarma');
  if (!articol) notFound();
  const locale = [
    ['Maternitate', site.contacte.maternitate],
    ['Urgențe pediatrice', site.contacte.urgentaPediatrica],
  ].filter(([, v]) => v);

  return (
    <>
      <div className="border-b border-alarma/20 bg-alarma-fundal">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
          <p className="mr-auto font-semibold text-alarma">Copilul nu respiră, este vânăt sau face convulsii?</p>
          <a href="tel:112" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-alarma px-6 text-lg font-semibold text-white">
            <Phone className="h-5 w-5" aria-hidden="true" /> Sunați la 112
          </a>
          {locale.map(([et, tel]) => (
            <a key={et} href={`tel:${tel}`} className="inline-flex min-h-12 items-center rounded-2xl border border-alarma/40 px-4 font-semibold text-alarma">
              {et}: {tel}
            </a>
          ))}
        </div>
      </div>
      <ArticolVizualizare articol={articol} surse={await surse()} />
    </>
  );
}
