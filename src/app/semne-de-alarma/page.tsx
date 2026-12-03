import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticolVizualizare } from '@/components/ArticolVizualizare';
import { citesteArticol, surse } from '@/lib/continut';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Semne de alarmă',
  description: 'Semnele de alarmă majore și semnele care necesită consult medical în aceeași zi la nou-născut.',
};

export default async function SemneDeAlarma() {
  // Pagina de urgență este afișată întotdeauna, indiferent de status, cu bannerul corespunzător.
  const articol = await citesteArticol('semne-de-alarma');
  if (!articol) notFound();

  return <ArticolVizualizare articol={articol} surse={await surse()} />;
}
