import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DIR_ARTICOLE, DIR_DATE, DIR_VERSIUNI, citesteSursaBruta, slugValid, type Sursa } from '@/lib/continut';
import {
  type Antet,
  type Status,
  STATUSURI,
  parseazaArticol,
  poateFiPublicat,
  serializeazaAntet,
} from '@/lib/continut-parser';

/** Tranzițiile permise între statusuri. */
export const TRANZITII: Record<Status, Status[]> = {
  ciorna: ['in-evaluare', 'arhivat'],
  'in-evaluare': ['ciorna', 'aprobat', 'arhivat'],
  aprobat: ['in-evaluare', 'publicat', 'arhivat'],
  publicat: ['in-evaluare', 'arhivat'],
  arhivat: ['ciorna'],
};

export interface Versiune {
  fisier: string;
  data: string;
  versiune: string;
  status: string;
}

export interface IntrareJurnal {
  data: string;
  utilizator: string;
  slug: string;
  actiune: string;
  detalii?: string;
}

async function scrieJurnal(i: IntrareJurnal) {
  await fs.mkdir(DIR_VERSIUNI, { recursive: true });
  await fs.appendFile(path.join(DIR_VERSIUNI, 'jurnal.jsonl'), JSON.stringify(i) + '\n', 'utf8');
}

export async function citesteJurnal(limita = 100): Promise<IntrareJurnal[]> {
  try {
    const t = await fs.readFile(path.join(DIR_VERSIUNI, 'jurnal.jsonl'), 'utf8');
    return t.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l) as IntrareJurnal).reverse().slice(0, limita);
  } catch {
    return [];
  }
}

async function arhiveazaVersiune(slug: string, continut: string) {
  const a = parseazaArticol(continut, slug).antet;
  const dir = path.join(DIR_VERSIUNI, slug);
  await fs.mkdir(dir, { recursive: true });
  const marca = new Date().toISOString().replace(/[:.]/g, '-');
  await fs.writeFile(path.join(dir, `${marca}__v${a.versiune}__${a.status}.mdx`), continut, 'utf8');
}

export async function listaVersiuni(slug: string): Promise<Versiune[]> {
  if (!slugValid(slug)) return [];
  try {
    const f = await fs.readdir(path.join(DIR_VERSIUNI, slug));
    return f
      .filter((x) => x.endsWith('.mdx'))
      .sort()
      .reverse()
      .map((fisier) => {
        const [marca, v, s] = fisier.replace('.mdx', '').split('__');
        return { fisier, data: marca, versiune: (v ?? '').replace(/^v/, ''), status: s ?? '' };
      });
  } catch {
    return [];
  }
}

export async function citesteVersiune(slug: string, fisier: string): Promise<string | null> {
  if (!slugValid(slug) || !/^[\w.-]+\.mdx$/.test(fisier)) return null;
  try {
    return await fs.readFile(path.join(DIR_VERSIUNI, slug, fisier), 'utf8');
  } catch {
    return null;
  }
}

function crestereVersiune(v: string): string {
  const [maj, min] = v.split('.').map((x) => Number(x) || 0);
  return `${maj}.${min + 1}`;
}

export type RezultatSalvare = { ok: true; antet: Antet } | { ok: false; eroare: string };

/**
 * Salvează un articol: validează antetul, aplică regulile de status, arhivează versiunea
 * anterioară și scrie jurnalul. Niciun articol nu devine „publicat” fără evaluator și aprobare.
 */
export async function salveazaArticol(
  slug: string,
  sursaNoua: string,
  utilizator: string,
  creare = false,
): Promise<RezultatSalvare> {
  if (!slugValid(slug)) return { ok: false, eroare: 'Identificator (slug) invalid.' };
  if (sursaNoua.length > 300_000) return { ok: false, eroare: 'Articolul este prea mare.' };
  if (/[<{}]/.test(parseazaArticol(sursaNoua).corp))
    return { ok: false, eroare: 'Textul nu poate conține caracterele < { } (rup compilarea MDX). Folosiți „sub”, „peste”.' };

  const veche = await citesteSursaBruta(slug);
  if (creare && veche) return { ok: false, eroare: 'Există deja un articol cu acest identificator.' };
  if (!creare && !veche) return { ok: false, eroare: 'Articolul nu există.' };

  const nou = parseazaArticol(sursaNoua, slug).antet;
  nou.slug = slug;
  if (!nou.titlu) return { ok: false, eroare: 'Titlul este obligatoriu.' };
  if (!(STATUSURI as readonly string[]).includes(nou.status)) return { ok: false, eroare: 'Status invalid.' };

  const vechi = veche ? parseazaArticol(veche, slug).antet : null;
  if (vechi && vechi.status !== nou.status && !TRANZITII[vechi.status].includes(nou.status))
    return { ok: false, eroare: `Tranziția „${vechi.status}” → „${nou.status}” nu este permisă.` };
  if (creare && nou.status !== 'ciorna') return { ok: false, eroare: 'Un articol nou începe ca ciornă.' };
  if (nou.status === 'publicat') {
    const p = poateFiPublicat(nou);
    if (!p.ok) return { ok: false, eroare: p.motiv ?? 'Nu poate fi publicat.' };
  }

  nou.actualizat = new Date().toISOString().slice(0, 10);
  if (vechi) {
    nou.versiune = crestereVersiune(vechi.versiune);
    await arhiveazaVersiune(slug, veche!);
  }

  const corp = parseazaArticol(sursaNoua, slug).corp;
  await fs.writeFile(path.join(DIR_ARTICOLE, `${slug}.mdx`), serializeazaAntet(nou) + '\n' + corp.trimEnd() + '\n', 'utf8');
  await scrieJurnal({
    data: new Date().toISOString(),
    utilizator,
    slug,
    actiune: creare ? 'creare' : vechi && vechi.status !== nou.status ? `status: ${vechi.status} → ${nou.status}` : 'editare',
    detalii: `v${nou.versiune}`,
  });
  return { ok: true, antet: nou };
}

export function sablonArticol(titlu: string, slug: string, categorie: string): string {
  const azi = new Date().toISOString().slice(0, 10);
  return `---
titlu: ${titlu}
slug: ${slug}
categorie: ${categorie}
ordine: 100
pictograma: file-text
rezumat:
status: ciorna
versiune: 0.1
actualizat: ${azi}
revizuireLa:
autor:
evaluator:
surse: []
---

## Pe scurt

## Ce trebuie să știți

### Subiect

## Ce este normal

## Ce pot face părinții

## Ce trebuie evitat

## Când contactați medicul

## Când este nevoie de evaluare urgentă

## Întrebări frecvente

### Întrebare?

Răspuns.
`;
}

/* ---------------- Referințe ---------------- */

export async function salveazaSursa(cheie: string, s: Sursa, utilizator: string): Promise<{ ok: boolean; eroare?: string }> {
  if (!/^[a-z0-9-]{3,60}$/.test(cheie)) return { ok: false, eroare: 'Cheie invalidă (litere mici, cifre, cratimă).' };
  if (!/^https:\/\//.test(s.url)) return { ok: false, eroare: 'Linkul trebuie să înceapă cu https://' };
  if (!s.titlu || !s.org) return { ok: false, eroare: 'Titlul și organizația sunt obligatorii.' };
  const fisier = path.join(DIR_DATE, 'surse.json');
  const brut = JSON.parse(await fs.readFile(fisier, 'utf8')) as Record<string, unknown>;
  brut[cheie] = { org: s.org, titlu: s.titlu, an: s.an || undefined, url: s.url, nota: s.nota || undefined, verificat: Boolean(s.verificat) };
  await fs.writeFile(fisier, JSON.stringify(brut, null, 2) + '\n', 'utf8');
  await scrieJurnal({ data: new Date().toISOString(), utilizator, slug: `sursa:${cheie}`, actiune: 'referință salvată' });
  return { ok: true };
}
