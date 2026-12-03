import Link from 'next/link';
import { AlertTriangle, BadgeCheck, Ban, CheckCircle2, ExternalLink, HandHeart, Siren, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';
import { Markdown } from '@/components/Markdown';
import { Pictograma } from '@/components/Pictograma';
import { BannerStatus } from '@/components/BannerStatus';
import { extrageIntrebari, type Articol, type TipSectiune } from '@/lib/continut-parser';
import type { Sursa } from '@/lib/continut';

const STIL: Partial<Record<TipSectiune, { cls: string; icon: ReactNode }>> = {
  normal: { cls: 'bg-salvie-deschis/60 border-salvie/30', icon: <CheckCircle2 className="h-5 w-5 text-salvie-inchis" /> },
  actiune: { cls: 'bg-crem border-linie', icon: <HandHeart className="h-5 w-5 text-salvie-inchis" /> },
  evitat: { cls: 'bg-crem border-linie', icon: <Ban className="h-5 w-5 text-gri" /> },
  medic: { cls: 'bg-atentie-fundal border-atentie/25', icon: <Stethoscope className="h-5 w-5 text-atentie" /> },
  urgent: { cls: 'bg-alarma-fundal border-alarma/30', icon: <AlertTriangle className="h-5 w-5 text-alarma" /> },
  apel112: { cls: 'bg-alarma-fundal border-alarma/40', icon: <Siren className="h-5 w-5 text-alarma" /> },
};

function dataRo(iso: string) {
  if (!iso) return '–';
  const [a, l, z] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, l - 1, z)).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function ArticolVizualizare({ articol, surse }: { articol: Articol; surse: Record<string, Sursa> }) {
  const { antet, sectiuni } = articol;
  const intrebari = extrageIntrebari(articol);
  const cuprins = sectiuni.filter((s) => s.tip !== 'rezumat');

  return (
    <article className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      <nav aria-label="Fir de navigare" className="text-[15px] text-gri">
        <Link href="/">Acasă</Link> <span aria-hidden="true">/</span> <Link href="/#teme">Teme</Link>
      </nav>

      <header className="mt-4 grid gap-5 md:grid-cols-[auto_1fr] md:items-start">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-salvie-deschis text-salvie-inchis">
          <Pictograma nume={antet.pictograma} className="h-7 w-7" />
        </span>
        <div>
          <p className="text-[15px] text-gri">Modulul {antet.categorie}</p>
          <h1 className="mt-1 text-[clamp(2rem,5vw,3rem)] leading-[1.08]">{antet.titlu}</h1>
          <p className="mt-3 max-w-[60ch] text-lg text-gri">{antet.rezumat}</p>
        </div>
      </header>

      <div className="mt-6 max-w-3xl">
        <BannerStatus antet={antet} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-semibold text-gri">În acest articol</p>
          <ul className="mt-2 flex gap-2 overflow-x-auto pb-2 lg:grid lg:gap-1 lg:overflow-visible">
            {cuprins.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="block rounded-full border border-linie px-3 py-1.5 text-left text-[15px] lg:rounded-lg lg:border-0 lg:px-2 lg:py-1 lg:hover:bg-crem">
                  {s.titlu}
                </a>
              </li>
            ))}
            <li className="shrink-0">
              <a href="#bibliografie" className="block rounded-full border border-linie px-3 py-1.5 text-left text-[15px] lg:rounded-lg lg:border-0 lg:px-2 lg:py-1 lg:hover:bg-crem">
                Bibliografie
              </a>
            </li>
          </ul>
        </aside>

        <div className="min-w-0">
          {sectiuni.map((s) => {
            if (s.tip === 'faq') {
              return (
                <section key={s.id} id={s.id} className="mt-12 scroll-mt-24">
                  <h2 className="text-2xl">{s.titlu}</h2>
                  <div className="mt-4 divide-y divide-linie rounded-2xl border border-linie">
                    {intrebari.map((q) => (
                      <details key={q.intrebare} className="group px-5 py-4">
                        <summary className="cursor-pointer list-none font-semibold marker:hidden">{q.intrebare}</summary>
                        <div className="mt-2">
                          <Markdown sursa={q.raspuns} />
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              );
            }
            const stil = STIL[s.tip];
            if (stil) {
              return (
                <section key={s.id} id={s.id} className={`mt-8 scroll-mt-24 rounded-[var(--radius-card)] border p-5 sm:p-6 ${stil.cls}`}>
                  <h2 className="flex items-center gap-2.5 text-xl">
                    {stil.icon}
                    {s.titlu}
                  </h2>
                  <Markdown sursa={s.corp} />
                </section>
              );
            }
            return (
              <section key={s.id} id={s.id} className={`scroll-mt-24 ${s.tip === 'rezumat' ? '' : 'mt-12'}`}>
                {s.tip === 'rezumat' ? <h2 className="sr-only">{s.titlu}</h2> : <h2 className="text-2xl">{s.titlu}</h2>}
                <div className={s.tip === 'rezumat' ? 'text-lg' : ''}>
                  <Markdown sursa={s.corp} />
                </div>
              </section>
            );
          })}

          <section id="bibliografie" className="mt-12 scroll-mt-24">
            <h2 className="text-2xl">Bibliografie</h2>
            <ol className="mt-4 grid gap-3">
              {antet.surse.map((cheie) => {
                const r = surse[cheie];
                if (!r) return null;
                return (
                  <li key={cheie} className="rounded-xl border border-linie p-4 text-[15px]">
                    <p className="font-semibold">{r.org}</p>
                    <p className="mt-1">
                      {r.titlu}
                      {r.an ? ` (${r.an})` : ''}
                    </p>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-salvie-inchis underline">
                      {r.url} <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {!r.verificat && <p className="mt-1 text-atentie">Referință de verificat de evaluatorul medical.</p>}
                    {r.nota && <p className="mt-1 text-gri">{r.nota}</p>}
                  </li>
                );
              })}
            </ol>
          </section>

          <footer className="mt-10 grid gap-2 rounded-2xl bg-crem p-5 text-[15px] text-gri sm:grid-cols-2">
            <p>
              <span className="font-semibold text-antracit">Ultima actualizare:</span> {dataRo(antet.actualizat)} · versiunea {antet.versiune}
            </p>
            <p>
              <span className="font-semibold text-antracit">Următoarea revizuire:</span> {dataRo(antet.revizuireLa)}
            </p>
            <p>
              <span className="font-semibold text-antracit">Autor:</span> {antet.autor || 'în curs de confirmare'}
            </p>
            <p className="flex items-center gap-1.5">
              {antet.status === 'publicat' && <BadgeCheck className="h-4 w-4 text-salvie-inchis" aria-hidden="true" />}
              <span className="font-semibold text-antracit">Evaluator medical:</span> {antet.evaluator || 'în așteptarea evaluării'}
            </p>
          </footer>
        </div>
      </div>
    </article>
  );
}
