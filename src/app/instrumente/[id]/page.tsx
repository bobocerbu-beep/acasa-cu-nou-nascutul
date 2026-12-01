import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { INSTRUMENTE } from '../lista';
import { citesteDate } from '@/lib/continut';
import { Varsta } from '@/components/instrumente/Varsta';
import { PierderePonderala } from '@/components/instrumente/PierderePonderala';
import { Jurnal } from '@/components/instrumente/Jurnal';
import { JurnalGreutate } from '@/components/instrumente/JurnalGreutate';
import { CalendarPersonal } from '@/components/instrumente/CalendarPersonal';
import { GhidCulori, type CuloareScaun } from '@/components/instrumente/GhidCulori';
import { Checklisturi, type Lista } from '@/components/instrumente/Checklisturi';
import type { DateOMS } from '@/lib/oms';
import type { EvenimentCalendar } from '@/lib/calculatoare';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return INSTRUMENTE.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const i = INSTRUMENTE.find((x) => x.id === id);
  return i ? { title: i.titlu, description: i.descriere } : {};
}

export default async function Instrument({ params }: Props) {
  const { id } = await params;
  const info = INSTRUMENTE.find((x) => x.id === id);
  if (!info) notFound();

  let continut: ReactNode = null;
  switch (info.id) {
    case 'varsta':
      continut = <Varsta />;
      break;
    case 'pierdere-ponderala':
      continut = <PierderePonderala />;
      break;
    case 'jurnal':
      continut = <Jurnal />;
      break;
    case 'greutate': {
      const d = await citesteDate<DateOMS & { verificat: boolean }>('oms-greutate-0-13-saptamani');
      continut = <JurnalGreutate oms={{ baieti: d.baieti, fete: d.fete }} verificat={d.verificat} />;
      break;
    }
    case 'calendar': {
      const d = await citesteDate<{ nota: string; evenimente: EvenimentCalendar[] }>('calendar');
      continut = <CalendarPersonal evenimente={d.evenimente} nota={d.nota} />;
      break;
    }
    case 'culori-scaun': {
      const d = await citesteDate<{ nota: string; culori: CuloareScaun[] }>('culori-scaun');
      continut = <GhidCulori culori={d.culori} nota={d.nota} />;
      break;
    }
    case 'checklisturi': {
      const d = await citesteDate<{ liste: Lista[] }>('checklisturi');
      continut = <Checklisturi liste={d.liste} />;
      break;
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <nav aria-label="Fir de navigare" className="text-[15px] text-gri">
        <Link href="/instrumente">Instrumente</Link>
      </nav>
      <h1 className="mt-2 text-[clamp(1.9rem,5vw,2.75rem)] leading-tight">{info.titlu}</h1>
      <p className="mt-2 max-w-[62ch] text-gri">{info.descriere}</p>
      <div className="mt-6">{continut}</div>
    </div>
  );
}
