import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { cerereAdmin } from '@/lib/api-admin';
import { citesteVersiune, salveazaArticol } from '@/lib/editorial';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ slug: string }> };

/** Salvează articolul (sursă MDX completă, cu antet). */
export async function PUT(req: Request, { params }: Ctx) {
  const c = await cerereAdmin(req);
  if ('raspuns' in c) return c.raspuns;
  const { slug } = await params;
  const { sursa, restaurareDin } = (await req.json().catch(() => ({}))) as { sursa?: string; restaurareDin?: string };

  let continut = typeof sursa === 'string' ? sursa : null;
  if (restaurareDin) continut = await citesteVersiune(slug, restaurareDin);
  if (!continut) return NextResponse.json({ eroare: 'Conținut lipsă.' }, { status: 400 });

  const r = await salveazaArticol(slug, continut, c.sesiune.utilizator);
  if (!r.ok) return NextResponse.json({ eroare: r.eroare }, { status: 400 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, antet: r.antet });
}

/** Citește o versiune arhivată: GET ?versiune=<fisier> */
export async function GET(req: Request, { params }: Ctx) {
  const c = await cerereAdmin(req);
  if ('raspuns' in c) return c.raspuns;
  const { slug } = await params;
  const fisier = new URL(req.url).searchParams.get('versiune') ?? '';
  const v = await citesteVersiune(slug, fisier);
  if (!v) return NextResponse.json({ eroare: 'Versiune inexistentă.' }, { status: 404 });
  return NextResponse.json({ sursa: v });
}
