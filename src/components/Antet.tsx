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
            <path d="M7.5 15.2 16 8.2l8.5 7" className="fill-none stroke-salvie-inchis" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 14v8.6h12V14" className="fill-none stroke-salvie-inchis" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
            <rect x="15" y="16.4" width="7.4" height="4.6" rx="2.3" className="fill-salvie" />
            <circle cx="13.4" cy="18.7" r="2.5" fill="#f1d9c7" stroke="#c9a48a" strokeWidth="0.7" />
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
