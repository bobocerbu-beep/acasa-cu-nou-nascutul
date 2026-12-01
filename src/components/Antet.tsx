import Link from 'next/link';
import { Siren } from 'lucide-react';
import { site } from '@/config/site';
import { MeniuMobil } from '@/components/MeniuMobil';

export const NAVIGATIE = [
  { href: '/#teme', eticheta: 'Teme' },
  { href: '/ghid-cronologic', eticheta: 'Zi cu zi' },
  { href: '/instrumente', eticheta: 'Instrumente' },
  { href: '/calendar', eticheta: 'Calendar' },
  { href: '/intrebari', eticheta: 'Întrebări' },
  { href: '/despre', eticheta: 'Despre' },
];

export function Antet() {
  return (
    <header className="sticky top-0 z-40 border-b border-linie bg-fundal/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-[17px] leading-tight">
          <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
            <circle cx="16" cy="16" r="15" className="fill-salvie-deschis" />
            <path d="M8 17.5c0-4.4 3.6-8 8-8s8 3.6 8 8" className="fill-none stroke-salvie-inchis" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16" cy="18.5" r="3.2" className="fill-salvie" />
          </svg>
          <span className="max-w-[9.5em] sm:max-w-none sm:whitespace-nowrap">{site.nume}</span>
        </Link>
        <nav aria-label="Navigare principală" className="ml-auto hidden items-center gap-1 lg:flex">
          {NAVIGATIE.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-[15px] text-gri hover:bg-crem hover:text-antracit">
              {n.eticheta}
            </Link>
          ))}
        </nav>
        <Link
          href="/semne-de-alarma"
          className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-alarma px-4 text-[15px] font-semibold text-white lg:ml-2"
        >
          <Siren className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Semne de alarmă</span>
          <span className="sm:hidden">Alarmă</span>
        </Link>
        <MeniuMobil />
      </div>
    </header>
  );
}
