import type { Metadata } from 'next';
import { StergereDate } from '@/components/instrumente/StergereDate';

export const metadata: Metadata = { title: 'Confidențialitate' };

export default function Confidentialitate() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Confidențialitate</h1>
      <div className="prose-medical mt-5 text-[17px]">
        <ul>
          <li>Nu aveți nevoie de cont. Nu folosim cookie-uri de urmărire, reclame sau instrumente de analiză a traficului.</li>
          <li>Datele introduse în instrumente (data nașterii, jurnale, greutăți, liste bifate) se păstrează <strong>doar în browserul acestui dispozitiv</strong> (localStorage) și nu sunt trimise către server.</li>
          <li>Oricine are acces la acest dispozitiv și la acest browser poate vedea datele. Pe un telefon sau calculator folosit în comun, ștergeți datele după utilizare.</li>
          <li>Datele se pot pierde dacă ștergeți istoricul browserului sau folosiți navigarea privată.</li>
          <li>Platforma nu stochează date despre pacienți. Singurul cookie folosit este cel de autentificare pentru administratori.</li>
        </ul>
      </div>
      <h2 className="mt-8 text-2xl">Ștergerea datelor</h2>
      <p className="mt-2 text-gri">Șterge toate datele salvate de această platformă în acest browser.</p>
      <div className="mt-4"><StergereDate /></div>
    </div>
  );
}
