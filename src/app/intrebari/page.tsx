import type { Metadata } from 'next';
import Link from 'next/link';
import { Markdown } from '@/components/Markdown';
import { articolePublice } from '@/lib/continut';
import { extrageIntrebari } from '@/lib/continut-parser';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Întrebări frecvente', description: 'Biblioteca întrebărilor frecvente ale părinților, grupate pe teme.' };

export default async function Intrebari() {
  const articole = await articolePublice();
  const grupuri = articole.map((a) => ({ a, q: extrageIntrebari(a) })).filter((g) => g.q.length);
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: grupuri
      .filter((g) => g.a.antet.status === 'publicat')
      .flatMap((g) => g.q.map((q) => ({ '@type': 'Question', name: q.intrebare, acceptedAnswer: { '@type': 'Answer', text: q.raspuns } }))),
  };
  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      {faqLd.mainEntity.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }} />
      )}
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Întrebări frecvente</h1>
      <nav aria-label="Teme" className="mt-5 flex flex-wrap gap-2">
        {grupuri.map(({ a }) => (
          <a key={a.antet.slug} href={`#${a.antet.slug}`} className="rounded-full border border-linie px-3 py-1.5 text-[15px]">{a.antet.titlu}</a>
        ))}
      </nav>
      {grupuri.map(({ a, q }) => (
        <section key={a.antet.slug} id={a.antet.slug} className="mt-10 scroll-mt-24">
          <h2 className="text-2xl">
            <Link href={`/articole/${a.antet.slug}`} className="hover:text-salvie-inchis">{a.antet.titlu}</Link>
          </h2>
          <div className="mt-3 divide-y divide-linie rounded-2xl border border-linie">
            {q.map((x) => (
              <details key={x.intrebare} className="px-5 py-4">
                <summary className="cursor-pointer font-semibold">{x.intrebare}</summary>
                <div className="mt-2"><Markdown sursa={x.raspuns} /></div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
