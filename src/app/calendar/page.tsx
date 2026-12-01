import type { Metadata } from 'next';
import { CalendarPersonal } from '@/components/instrumente/CalendarPersonal';
import { citesteDate } from '@/lib/continut';
import type { EvenimentCalendar } from '@/lib/calculatoare';

export const metadata: Metadata = {
  title: 'Calendarul controalelor',
  description: 'Consultațiile medicului de familie, vaccinurile și screeningurile din primele luni, calculate din data nașterii.',
};

export default async function Calendar() {
  const d = await citesteDate<{ nota: string; evenimente: EvenimentCalendar[] }>('calendar');
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Calendarul controalelor și vaccinurilor</h1>
      <p className="mt-3 max-w-[62ch] text-lg text-gri">Introduceți data nașterii pentru a vedea datele orientative ale controalelor, vaccinurilor și screeningurilor.</p>
      <div className="mt-6">
        <CalendarPersonal evenimente={d.evenimente} nota={d.nota} />
      </div>
    </div>
  );
}
