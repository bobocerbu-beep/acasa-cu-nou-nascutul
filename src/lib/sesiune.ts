/**
 * Sesiune de administrare semnată HMAC-SHA256 (Web Crypto: funcționează și în middleware).
 * Cookie: HttpOnly, Secure (în producție), SameSite=Strict, valabil 8 ore.
 */

export const COOKIE_SESIUNE = 'acasa_admin';
export const DURATA_SESIUNE_S = 8 * 60 * 60;

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET lipsește sau are sub 32 de caractere.');
  return s;
}

async function cheie(): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export interface DateSesiune {
  utilizator: string;
  expira: number; // secunde epoch
}

export async function creeazaToken(utilizator: string): Promise<string> {
  const date: DateSesiune = { utilizator, expira: Math.floor(Date.now() / 1000) + DURATA_SESIUNE_S };
  const corp = b64url(enc.encode(JSON.stringify(date)));
  const sem = await crypto.subtle.sign('HMAC', await cheie(), enc.encode(corp));
  return `${corp}.${b64url(sem)}`;
}

export async function verificaToken(token: string | undefined): Promise<DateSesiune | null> {
  if (!token) return null;
  const [corp, sem] = token.split('.');
  if (!corp || !sem) return null;
  try {
    const asteptat = b64url(await crypto.subtle.sign('HMAC', await cheie(), enc.encode(corp)));
    if (asteptat.length !== sem.length) return null;
    let dif = 0;
    for (let i = 0; i < sem.length; i++) dif |= asteptat.charCodeAt(i) ^ sem.charCodeAt(i);
    if (dif !== 0) return null;
    const json = atob(corp.replace(/-/g, '+').replace(/_/g, '/'));
    const date = JSON.parse(json) as DateSesiune;
    if (typeof date.utilizator !== 'string' || date.expira < Date.now() / 1000) return null;
    return date;
  } catch {
    return null;
  }
}
