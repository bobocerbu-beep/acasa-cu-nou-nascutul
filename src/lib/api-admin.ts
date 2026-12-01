import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_SESIUNE, verificaToken, type DateSesiune } from '@/lib/sesiune';

/** Verifică sesiunea și originea cererii (protecție CSRF pe lângă SameSite=Strict). */
export async function cerereAdmin(req: Request): Promise<{ sesiune: DateSesiune } | { raspuns: NextResponse }> {
  if (req.method !== 'GET') {
    const origine = req.headers.get('origin');
    const gazda = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
    if (!origine || !gazda || new URL(origine).host !== gazda)
      return { raspuns: NextResponse.json({ eroare: 'Origine nepermisă' }, { status: 403 }) };
  }
  const sesiune = await verificaToken((await cookies()).get(COOKIE_SESIUNE)?.value);
  if (!sesiune) return { raspuns: NextResponse.json({ eroare: 'Neautentificat' }, { status: 401 }) };
  return { sesiune };
}

export async function sesiuneCurenta(): Promise<DateSesiune | null> {
  return verificaToken((await cookies()).get(COOKIE_SESIUNE)?.value);
}
