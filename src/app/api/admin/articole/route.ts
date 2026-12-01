import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { cerereAdmin } from '@/lib/api-admin';
import { salveazaArticol, sablonArticol } from '@/lib/editorial';
import { slugify } from '@/lib/continut-parser';

export const runtime = 'nodejs';

/** Creează un articol nou (întotdeauna ca ciornă). */
export async function POST(req: Request) {
  const c = await cerereAdmin(req);
  if ('raspuns' in c) return c.raspuns;
  const { titlu = '', categorie = '' } = (await req.json().catch(() => ({}))) as { titlu?: string; categorie?: string };
  const slug = slugify(String(titlu)).slice(0, 80);
  if (!slug) return NextResponse.json({ eroare: 'Titlul este obligatoriu.' }, { status: 400 });
  const r = await salveazaArticol(slug, sablonArticol(String(titlu).trim(), slug, String(categorie).slice(0, 4)), c.sesiune.utilizator, true);
  if (!r.ok) return NextResponse.json({ eroare: r.eroare }, { status: 400 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, slug });
}
