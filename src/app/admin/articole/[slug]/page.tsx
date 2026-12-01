import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { NavAdmin } from '@/components/admin/NavAdmin';
import { Editor } from '@/components/admin/Editor';
import { sesiuneCurenta } from '@/lib/api-admin';
import { citesteSursaBruta, surse } from '@/lib/continut';
import { TRANZITII, listaVersiuni } from '@/lib/editorial';
import { parseazaArticol } from '@/lib/continut-parser';

export const dynamic = 'force-dynamic';

export default async function EditareArticol({ params }: { params: Promise<{ slug: string }> }) {
  const sesiune = await sesiuneCurenta();
  if (!sesiune) redirect('/admin/autentificare');
  const { slug } = await params;
  const sursa = await citesteSursaBruta(slug);
  if (!sursa) notFound();
  const a = parseazaArticol(sursa, slug);
  const [versiuni, referinte] = await Promise.all([listaVersiuni(slug), surse()]);

  return (
    <>
      <NavAdmin utilizator={sesiune.utilizator} />
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl">{a.antet.titlu}</h1>
        <Link href={`/articole/${slug}`} target="_blank" className="font-semibold text-salvie-inchis">Previzualizare publică ↗</Link>
      </div>
      <Editor
        slug={slug}
        sursaInitiala={sursa}
        statusCurent={a.antet.status}
        tranzitii={TRANZITII[a.antet.status]}
        versiuni={versiuni}
        referinte={Object.entries(referinte).map(([cheie, r]) => ({ cheie, eticheta: `${r.org} – ${r.titlu}`.slice(0, 140), verificat: r.verificat }))}
      />
    </>
  );
}
