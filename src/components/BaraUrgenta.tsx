import Link from 'next/link';
import { Siren } from 'lucide-react';

/** Bară fixă pe mobil: acces permanent la semnele de alarmă. */
export function BaraUrgenta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-linie bg-fundal/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <div className="mx-auto max-w-md">
        <Link href="/semne-de-alarma" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-alarma font-semibold text-white">
          <Siren className="h-5 w-5" aria-hidden="true" /> Semne de alarmă
        </Link>
      </div>
    </div>
  );
}
