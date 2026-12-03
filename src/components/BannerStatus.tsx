import { FileWarning } from 'lucide-react';
import { ETICHETE_STATUS, type Antet } from '@/lib/continut-parser';
import { site } from '@/config/site';

/** Banner afișat pe orice material care nu a fost încă aprobat și publicat. */
export function BannerStatus({ antet }: { antet: Antet }) {
  // Bannerul public este dezactivat implicit (AFISEAZA_BANNER_STATUS=true îl reactivează).
  if (!site.afiseazaBannerStatus || antet.status === 'publicat') return null;
  return (
    <div role="note" className="flex gap-3 rounded-2xl border border-atentie/30 bg-atentie-fundal p-4 text-[15px] text-atentie">
      <FileWarning className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        <strong>{ETICHETE_STATUS[antet.status]} – material neevaluat medical.</strong> Acest text este în curs de
        redactare și nu a fost încă aprobat de un medic. Nu îl folosiți pentru decizii medicale.
        {antet.necesitaVerificareSpecialist && ' Conținutul necesită verificarea unui specialist înainte de publicare.'}
      </p>
    </div>
  );
}
