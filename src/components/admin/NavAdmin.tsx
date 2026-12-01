'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const L = [
  { href: '/admin', t: 'Articole' },
  { href: '/admin/intrebari', t: 'Întrebări frecvente' },
  { href: '/admin/surse', t: 'Referințe' },
  { href: '/admin/jurnal', t: 'Jurnal modificări' },
];

export function NavAdmin({ utilizator }: { utilizator: string }) {
  const cale = usePathname();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-linie pb-4">
      <nav aria-label="Administrare" className="flex flex-wrap gap-1">
        {L.map((l) => (
          <Link key={l.href} href={l.href} className={`rounded-full px-3 py-2 text-[15px] ${cale === l.href ? 'bg-antracit text-fundal' : 'hover:bg-crem'}`}>
            {l.t}
          </Link>
        ))}
      </nav>
      <span className="ml-auto text-sm text-gri">{utilizator}</span>
      <button
        type="button"
        className="rounded-full border border-linie px-3 py-2 text-[15px]"
        onClick={async () => {
          await fetch('/api/admin/autentificare', { method: 'DELETE' });
          router.replace('/admin/autentificare');
        }}
      >
        Ieșire
      </button>
    </div>
  );
}
