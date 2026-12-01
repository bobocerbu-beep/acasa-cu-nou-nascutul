import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';

export function Camp({ id, eticheta, ajutor, children }: { id: string; eticheta: string; ajutor?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">{eticheta}</label>
      {children}
      {ajutor && <p className="text-sm text-gri">{ajutor}</p>}
    </div>
  );
}

export const clsInput =
  'h-12 w-full rounded-xl border border-linie bg-fundal px-3.5 text-base outline-none focus:border-salvie-inchis';

export const clsButon =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-salvie-inchis px-4 font-semibold text-white disabled:opacity-50';

export const clsButonSecundar =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-linie px-4 font-semibold';

export function Panou({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[var(--radius-card)] border border-linie bg-fundal p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function NotaLocala() {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-crem p-3 text-sm text-gri">
      <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      Datele rămân doar în acest browser, pe acest dispozitiv. Nu sunt trimise nicăieri. Pe un dispozitiv folosit de mai multe
      persoane, ștergeți-le după utilizare (pagina Confidențialitate).
    </p>
  );
}

export function NotaNediagnostic() {
  return (
    <p className="text-sm text-gri">
      Rezultatul este orientativ și nu înlocuiește evaluarea medicală. Dacă observați un semn de alarmă, nu așteptați rezultatul
      unui instrument: sunați la 112 sau mergeți la medic.
    </p>
  );
}

export function Mesaj({ nivel, children }: { nivel: 'ok' | 'atentie' | 'urgent' | 'info'; children: ReactNode }) {
  const cls = {
    ok: 'bg-salvie-deschis text-salvie-inchis border-salvie/30',
    atentie: 'bg-atentie-fundal text-atentie border-atentie/30',
    urgent: 'bg-alarma-fundal text-alarma border-alarma/30',
    info: 'bg-crem text-antracit border-linie',
  }[nivel];
  return (
    <div role="status" aria-live="polite" className={`rounded-xl border p-4 ${cls}`}>
      {children}
    </div>
  );
}
