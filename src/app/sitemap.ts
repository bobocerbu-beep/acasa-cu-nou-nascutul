import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { toateArticolele } from '@/lib/continut';
import { INSTRUMENTE } from './instrumente/lista';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // În hartă intră doar materialele publicate (aprobate medical).
  const articole = (await toateArticolele()).filter((a) => a.antet.status === 'publicat');
  const statice = ['', '/semne-de-alarma', '/ghid-cronologic', '/instrumente', '/calendar', '/intrebari', '/despre', '/confidentialitate'];
  return [
    ...statice.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.7 })),
    ...INSTRUMENTE.map((i) => ({ url: `${site.url}/instrumente/${i.id}`, changeFrequency: 'yearly' as const, priority: 0.5 })),
    ...articole.map((a) => ({ url: `${site.url}/articole/${a.antet.slug}`, lastModified: a.antet.actualizat, priority: 0.8 })),
  ];
}
