import 'server-only';
import { scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, l: number, o: object) => Promise<Buffer>;
const PARAM = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/**
 * ADMIN_USERS = "utilizator1:scrypt$<salt-hex>$<hash-hex>,utilizator2:scrypt$..."
 * Generați valoarea cu: npm run parola -- <utilizator>
 */
function utilizatori(): Map<string, string> {
  const m = new Map<string, string>();
  for (const intrare of (process.env.ADMIN_USERS ?? '').split(',')) {
    const i = intrare.indexOf(':');
    if (i > 0) m.set(intrare.slice(0, i).trim(), intrare.slice(i + 1).trim());
  }
  return m;
}

export async function verificaParola(utilizator: string, parola: string): Promise<boolean> {
  const stocat = utilizatori().get(utilizator);
  // Calculăm oricum un hash, ca timpul de răspuns să nu dezvăluie dacă utilizatorul există.
  const [alg, saltHex, hashHex] = (stocat ?? 'scrypt$00$00').split('$');
  if (alg !== 'scrypt') return false;
  const asteptat = Buffer.from(hashHex, 'hex');
  const calculat = await scrypt(parola, Buffer.from(saltHex, 'hex'), Math.max(asteptat.length, 32), PARAM);
  return Boolean(stocat) && asteptat.length === calculat.length && timingSafeEqual(asteptat, calculat);
}

/* Limitare simplă a încercărilor de autentificare (în memorie, per IP). */
const incercari = new Map<string, { n: number; pana: number }>();

export function permiteIncercare(ip: string): boolean {
  const acum = Date.now();
  const r = incercari.get(ip);
  if (!r || r.pana < acum) {
    incercari.set(ip, { n: 1, pana: acum + 15 * 60_000 });
    return true;
  }
  r.n += 1;
  return r.n <= 5;
}

export function reseteazaIncercari(ip: string): void {
  incercari.delete(ip);
}
