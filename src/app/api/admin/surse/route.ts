import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { cerereAdmin } from '@/lib/api-admin';
import { salveazaSursa } from '@/lib/editorial';
import type { Sursa } from '@/lib/continut';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const c = await cerereAdmin(req);
  if ('raspuns' in c) return c.raspuns;
  const d = (await req.json().catch(() => ({}))) as Partial<Sursa> & { cheie?: string };
  const r = await salveazaSursa(
    String(d.cheie ?? ''),
    { org: String(d.org ?? ''), titlu: String(d.titlu ?? ''), an: d.an ? Number(d.an) : undefined, url: String(d.url ?? ''), nota: d.nota ? String(d.nota) : undefined, verificat: Boolean(d.verificat) },
    c.sesiune.utilizator,
  );
  if (!r.ok) return NextResponse.json({ eroare: r.eroare }, { status: 400 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
