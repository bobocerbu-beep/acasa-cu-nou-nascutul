'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const LEGATURI = [
  { href: '/#teme', eticheta: 'Teme medicale' },
  { href: '/ghid-cronologic', eticheta: 'Ghid zi cu zi' },
  { href: '/instrumente', eticheta: 'Instrumente' },
  { href: '/calendar', eticheta: 'Calendarul controalelor' },
  { href: '/intrebari', eticheta: 'Întrebări frecvente' },
  { href: '/cauta', eticheta: 'Căutare' },
  { href: '/despre', eticheta: 'Despre și autori' },
  { href: '/confidentialitate', eticheta: 'Confidențialitate' },
];

export function MeniuMobil() {
  const [deschis, setDeschis] = useState(false);
  const cale = usePathname();
  useEffect(() => setDeschis(false), [cale]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setDeschis(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={deschis}
        aria-controls="meniu-mobil"
        onClick={() => setDeschis((d) => !d)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-linie"
      >
        {deschis ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        <span className="sr-only">{deschis ? 'Închide meniul' : 'Deschide meniul'}</span>
      </button>
      {deschis && (
        <nav id="meniu-mobil" aria-label="Meniu" className="absolute inset-x-0 top-full border-b border-linie bg-fundal px-4 pb-6 pt-2 shadow-sm">
          <ul className="grid gap-1">
            {LEGATURI.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-12 items-center rounded-xl px-3 text-[17px] hover:bg-crem">
                  {l.eticheta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
