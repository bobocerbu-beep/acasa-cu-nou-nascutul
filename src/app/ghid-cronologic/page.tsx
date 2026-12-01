import type { Metadata } from 'next';
import { articolePublice, citesteDate } from '@/lib/continut';
import { GhidCronologic, type DateGhid } from '@/components/instrumente/GhidCronologic';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Ghid zi cu zi',
  description: 'Ce este de așteptat în ziua 1, 2, 3, zilele 4–7, săptămânile 2–4 și lunile 2–3: alimentație, scutece, somn, dezvoltare, controale.',
};

export default async function Pagina({ searchParams }: { searchParams: Promise<{ perioada?: string }> }) {
  const { perioada } = await searchParams;
  const ghid = await citesteDate<DateGhid>('ghid-cronologic');
  const titluri = Object.fromEntries((await articolePublice()).map((a) => [a.antet.slug, a.antet.titlu]));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Ghid zi cu zi</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-gri">{ghid.nota}</p>
      <GhidCronologic ghid={ghid} initial={perioada} titluri={titluri} />
    </div>
  );
}
