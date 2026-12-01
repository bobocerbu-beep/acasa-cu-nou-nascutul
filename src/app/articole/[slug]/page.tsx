import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArticolVizualizare } from '@/components/ArticolVizualizare';
import { citesteArticol, estePublic, surse } from '@/lib/continut';
import { site } from '@/config/site';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await citesteArticol(slug);
  if (!a || !estePublic(a.antet)) return {};
  return {
    title: a.antet.titlu,
    description: a.antet.rezumat,
    alternates: { canonical: `/articole/${slug}` },
    robots: a.antet.status === 'publicat' ? undefined : { index: false, follow: true },
    openGraph: { title: a.antet.titlu, description: a.antet.rezumat, type: 'article', siteName: site.nume },
  };
}

export default async function PaginaArticol({ params }: Props) {
  const { slug } = await params;
  if (slug === 'semne-de-alarma') redirect('/semne-de-alarma');
  const articol = await citesteArticol(slug);
  if (!articol || !estePublic(articol.antet)) notFound();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: articol.antet.titlu,
    description: articol.antet.rezumat,
    inLanguage: 'ro',
    dateModified: articol.antet.actualizat,
    audience: { '@type': 'PeopleAudience', audienceType: 'Părinți' },
    ...(articol.antet.status === 'publicat' && articol.antet.evaluator
      ? { reviewedBy: { '@type': 'Person', name: articol.antet.evaluator }, lastReviewed: articol.antet.aprobatLa }
      : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ArticolVizualizare articol={articol} surse={await surse()} />
    </>
  );
}
