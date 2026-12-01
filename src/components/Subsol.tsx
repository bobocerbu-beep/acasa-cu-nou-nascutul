import Link from 'next/link';
import { site } from '@/config/site';

export function Subsol() {
  return (
    <footer className="mt-20 border-t border-linie bg-crem">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-lg">{site.nume}</p>
          {site.institutie.nume && <p className="mt-1 text-gri">{site.institutie.nume}</p>}
          <p className="mt-3 text-[15px] text-gri">
            Gratuit, fără cont și fără reclame. Informațiile au rol educațional și nu înlocuiesc consultul medical.
          </p>
        </div>
        <nav aria-label="Legături utile" className="grid content-start gap-2 text-[15px]">
          <Link href="/semne-de-alarma" className="font-semibold text-alarma">Semne de alarmă</Link>
          <Link href="/despre">Despre, autori și evaluare medicală</Link>
          <Link href="/confidentialitate">Confidențialitate</Link>
          <Link href="/intrebari">Întrebări frecvente</Link>
        </nav>
        <div className="text-[15px] text-gri">
          <p>În caz de urgență sunați la <a href="tel:112" className="font-semibold text-antracit">112</a>.</p>
          {site.institutie.telefon && <p className="mt-1">Telefon: {site.institutie.telefon}</p>}
          {site.institutie.email && <p className="mt-1">E-mail: {site.institutie.email}</p>}
        </div>
      </div>
    </footer>
  );
}
