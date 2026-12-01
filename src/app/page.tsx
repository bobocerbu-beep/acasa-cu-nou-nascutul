import Link from 'next/link';
import { ArrowRight, Calculator, CalendarDays, ClipboardCheck, LineChart, NotebookPen, Palette, Phone, Search, Siren } from 'lucide-react';
import { IlustratieNouNascut } from '@/components/Ilustratie';
import { Pictograma } from '@/components/Pictograma';
import { articolePublice, citesteDate, intrebariFrecvente } from '@/lib/continut';
import { site } from '@/config/site';
import type { EvenimentCalendar } from '@/lib/calculatoare';

export const dynamic = 'force-dynamic';

interface Ghid {
  perioade: { id: string; eticheta: string; alimentatie: string }[];
}

const ALARMA_SCURT = [
  'Nu respiră, are pauze de respirație de 20 de secunde sau mai mult',
  'Buze sau față vinete',
  'Respirație foarte grea, cu tiraj sau geamăt',
  'Convulsii sau nu poate fi trezit',
  'Vărsături verzi',
];
const URGENT_SCURT = [
  'Temperatură de cel puțin 38°C sub vârsta de 3 luni',
  'Refuză mesele, foarte puține scutece ude',
  'Icter accentuat sau scaune albe-gri',
];

const INSTRUMENTE = [
  { href: '/instrumente/varsta', titlu: 'Vârsta copilului și vârsta corectată', icon: Calculator },
  { href: '/instrumente/pierdere-ponderala', titlu: 'Pierderea ponderală procentuală', icon: LineChart },
  { href: '/instrumente/jurnal', titlu: 'Jurnalul meselor, alăptării și scutecelor', icon: NotebookPen },
  { href: '/instrumente/greutate', titlu: 'Jurnalul greutății și curbe OMS', icon: LineChart },
  { href: '/instrumente/culori-scaun', titlu: 'Ghidul culorilor scaunului', icon: Palette },
  { href: '/instrumente/checklisturi', titlu: 'Checklisturi: casă, externare, prima săptămână', icon: ClipboardCheck },
];

export default async function Acasa() {
  const [articole, intrebari, ghid, calendar] = await Promise.all([
    articolePublice(),
    intrebariFrecvente(),
    citesteDate<Ghid>('ghid-cronologic'),
    citesteDate<{ evenimente: EvenimentCalendar[] }>('calendar'),
  ]);
  const teme = articole.filter((a) => a.antet.slug !== 'semne-de-alarma');
  const faq = ['alaptarea', 'somnul', 'urina-si-scaunele', 'icterul-neonatal', 'plansul-colicile-refluxul', 'vaccinare-si-screening']
    .map((s) => intrebari.find((q) => q.articol === s))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <>
      {/* Intro + căutare */}
      <section className="border-b border-linie bg-crem">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:py-16 max-md:gap-4 max-md:pb-5 max-md:pt-7">
          <div>
            <h1 className="text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.04]">Acasă cu nou-născutul</h1>
            <p className="mt-4 max-w-[34ch] text-xl text-gri">
              Informații medicale clare, bazate pe dovezi, pentru primele 28 de zile acasă și până la 3 luni.
            </p>
            <form action="/cauta" role="search" className="mt-7 flex max-w-xl gap-2">
              <label htmlFor="q" className="sr-only">Caută în conținutul medical</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gri" aria-hidden="true" />
                <input
                  id="q"
                  name="q"
                  type="search"
                  placeholder="De exemplu: icter, bont ombilical, colici"
                  className="h-13 w-full rounded-2xl border border-linie bg-fundal pl-12 pr-4 text-base shadow-sm outline-none focus:border-salvie"
                />
              </div>
              <button className="h-13 rounded-2xl bg-salvie-inchis px-5 font-semibold text-white">Caută</button>
            </form>
            <p className="mt-4 text-[15px] text-gri">Gratuit, fără cont, fără reclame. Nu înlocuiește consultul medical.</p>
          </div>
          <IlustratieNouNascut className="mx-auto w-full max-w-[260px] md:max-w-md" />
        </div>
      </section>

      {/* Semne de alarmă – permanent vizibile */}
      <section aria-labelledby="alarma-titlu" className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="grid gap-5 rounded-[var(--radius-card)] border border-alarma/30 bg-alarma-fundal p-5 sm:p-7 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <h2 id="alarma-titlu" className="flex items-center gap-2 text-2xl text-alarma">
              <Siren className="h-6 w-6" aria-hidden="true" /> Sunați imediat la 112
            </h2>
            <ul className="mt-3 grid gap-1.5 text-[16px]">
              {ALARMA_SCURT.map((t) => (
                <li key={t} className="flex gap-2"><span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-alarma" />{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xl">Mergeți la medic în aceeași zi</h3>
            <ul className="mt-3 grid gap-1.5 text-[16px]">
              {URGENT_SCURT.map((t) => (
                <li key={t} className="flex gap-2"><span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-atentie" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2 md:justify-center">
            <a href="tel:112" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-alarma px-5 font-semibold text-white">
              <Phone className="h-5 w-5" aria-hidden="true" /> 112
            </a>
            <Link href="/semne-de-alarma" className="inline-flex min-h-12 items-center justify-center gap-1 rounded-2xl border border-alarma/40 px-5 font-semibold text-alarma">
              Lista completă <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Categorii */}
      <section id="teme" aria-labelledby="teme-titlu" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:px-6">
        <h2 id="teme-titlu" className="text-3xl">Teme medicale</h2>
        <p className="mt-2 max-w-[60ch] text-gri">Fiecare temă explică ce este normal, ce puteți face, ce trebuie evitat și când este nevoie de medic.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teme.map((a) => (
            <li key={a.antet.slug}>
              <Link href={`/articole/${a.antet.slug}`} className="group flex h-full gap-4 rounded-[var(--radius-card)] border border-linie bg-fundal p-5 transition hover:border-salvie hover:shadow-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-salvie-deschis text-salvie-inchis">
                  <Pictograma nume={a.antet.pictograma} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-lg leading-snug group-hover:text-salvie-inchis">{a.antet.titlu}</span>
                  <span className="mt-1 line-clamp-2 block text-[15px] text-gri">{a.antet.rezumat}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Ghid zi cu zi */}
      <section aria-labelledby="ghid-titlu" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="rounded-[var(--radius-card)] bg-salvie-deschis p-6 sm:p-8">
          <h2 id="ghid-titlu" className="text-3xl">Primele zile acasă, zi cu zi</h2>
          <p className="mt-2 max-w-[60ch] text-gri">Alegeți vârsta copilului pentru informații despre alimentație, scutece, somn, dezvoltare și controale. Fiecare copil are ritmul lui.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {ghid.perioade.map((p) => (
              <li key={p.id}>
                <Link href={`/ghid-cronologic?perioada=${p.id}`} className="inline-flex min-h-11 items-center rounded-full border border-salvie/40 bg-fundal px-4 font-medium hover:border-salvie-inchis">
                  {p.eticheta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Instrumente */}
      <section aria-labelledby="instr-titlu" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="instr-titlu" className="text-3xl">Instrumente</h2>
          <Link href="/instrumente" className="font-semibold text-salvie-inchis">Toate instrumentele →</Link>
        </div>
        <p className="mt-2 max-w-[60ch] text-gri">Datele introduse rămân doar pe telefonul dumneavoastră. Instrumentele nu pun diagnostice și nu recomandă tratamente.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INSTRUMENTE.map(({ href, titlu, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-16 items-center gap-3 rounded-2xl border border-linie p-4 hover:border-salvie">
                <Icon className="h-5 w-5 shrink-0 text-salvie-inchis" aria-hidden="true" />
                <span className="font-medium">{titlu}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Calendar */}
      <section aria-labelledby="cal-titlu" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <h2 id="cal-titlu" className="text-3xl">Calendarul controalelor</h2>
            <p className="mt-2 text-gri">Consultațiile medicului de familie, vaccinurile și screeningurile din primele luni, orientativ.</p>
            <Link href="/calendar" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-antracit px-5 font-semibold text-fundal">
              <CalendarDays className="h-4 w-4" aria-hidden="true" /> Calendarul meu
            </Link>
          </div>
          <ol className="grid gap-0 border-l-2 border-salvie/40 pl-5">
            {calendar.evenimente.slice(0, 7).map((e) => (
              <li key={e.id} className="relative pb-4">
                <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-fundal bg-salvie" />
                <p className="text-sm font-semibold text-salvie-inchis">{e.zi === 0 ? 'La naștere' : e.zi < 60 ? `Ziua ${e.zi}` : `${Math.round(e.zi / 30.4)} luni`}</p>
                <p className="font-medium">{e.eticheta}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Întrebări frecvente */}
      <section aria-labelledby="faq-titlu" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="faq-titlu" className="text-3xl">Întrebări frecvente</h2>
          <Link href="/intrebari" className="font-semibold text-salvie-inchis">Toate întrebările →</Link>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {faq.map((q) => (
            <details key={q.intrebare} className="rounded-2xl border border-linie bg-fundal p-5">
              <summary className="cursor-pointer font-semibold">{q.intrebare}</summary>
              <p className="mt-2 text-gri">{q.raspuns.replace(/\*\*/g, '')}</p>
              <Link href={`/articole/${q.articol}`} className="mt-2 inline-block text-[15px] font-semibold text-salvie-inchis">{q.titluArticol} →</Link>
            </details>
          ))}
        </div>
      </section>

      {/* Autori */}
      <section aria-labelledby="autori-titlu" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="grid gap-6 rounded-[var(--radius-card)] border border-linie p-6 sm:p-8 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 id="autori-titlu" className="text-3xl">Autori și evaluare medicală</h2>
            <p className="mt-3 text-gri">
              Fiecare articol este redactat, verificat cu ghidurile internaționale și naționale în vigoare și aprobat de un medic
              autorizat înainte de publicare. Data ultimei actualizări și evaluatorul apar la finalul fiecărui articol.
            </p>
          </div>
          <div>
            {site.echipa.filter((p) => p.confirmat).length ? (
              <ul className="grid gap-3">
                {site.echipa.filter((p) => p.confirmat).map((p) => (
                  <li key={p.nume} className="rounded-xl bg-crem p-4">
                    <p className="font-semibold">{p.nume}</p>
                    <p className="text-[15px] text-gri">{p.titlu} · {p.rol}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-atentie-fundal p-4 text-atentie">
                Echipa medicală va fi afișată după confirmarea identității și aprobarea materialelor. În prezent, conținutul este în
                stadiul de ciornă.
              </p>
            )}
            <Link href="/despre" className="mt-4 inline-block font-semibold text-salvie-inchis">Despre procesul editorial →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
