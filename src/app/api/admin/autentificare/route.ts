import { NextResponse } from 'next/server';
import { COOKIE_SESIUNE, DURATA_SESIUNE_S, creeazaToken } from '@/lib/sesiune';
import { permiteIncercare, reseteazaIncercari, verificaParola } from '@/lib/parole';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
  if (!permiteIncercare(ip)) return NextResponse.json({ eroare: 'Prea multe încercări. Reîncercați peste 15 minute.' }, { status: 429 });

  let date: { utilizator?: string; parola?: string };
  try {
    date = await req.json();
  } catch {
    return NextResponse.json({ eroare: 'Cerere invalidă' }, { status: 400 });
  }
  const utilizator = String(date.utilizator ?? '').slice(0, 64);
  const parola = String(date.parola ?? '').slice(0, 256);
  if (!(await verificaParola(utilizator, parola))) {
    return NextResponse.json({ eroare: 'Utilizator sau parolă incorecte.' }, { status: 401 });
  }
  reseteazaIncercari(ip);
  const r = NextResponse.json({ ok: true });
  r.cookies.set(COOKIE_SESIUNE, await creeazaToken(utilizator), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_INSECURE !== 'true',
    sameSite: 'strict',
    path: '/',
    maxAge: DURATA_SESIUNE_S,
  });
  return r;
}

export async function DELETE() {
  const r = NextResponse.json({ ok: true });
  r.cookies.set(COOKIE_SESIUNE, '', { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 0 });
  return r;
}
