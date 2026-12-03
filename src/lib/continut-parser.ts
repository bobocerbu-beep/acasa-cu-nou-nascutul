/**
 * Parser fără dependențe pentru fișierele de conținut (.mdx):
 *  - antet (frontmatter) YAML simplu: `cheie: valoare` și `cheie: [a, b, c]`;
 *  - împărțirea corpului pe secțiuni `## Titlu`;
 *  - text simplu pentru indexul de căutare.
 * Folosit atât de aplicația Next.js, cât și de scriptul de previzualizare.
 */

export const STATUSURI = ['ciorna', 'in-evaluare', 'aprobat', 'publicat', 'arhivat'] as const;
export type Status = (typeof STATUSURI)[number];

export const ETICHETE_STATUS: Record<Status, string> = {
  ciorna: 'Ciornă',
  'in-evaluare': 'În evaluare',
  aprobat: 'Aprobat',
  publicat: 'Publicat',
  arhivat: 'Arhivat',
};

export interface Antet {
  titlu: string;
  slug: string;
  categorie: string;
  ordine: number;
  pictograma: string;
  rezumat: string;
  status: Status;
  versiune: string;
  actualizat: string;
  revizuireLa: string;
  autor: string;
  evaluator: string;
  aprobatDe?: string;
  aprobatLa?: string;
  necesitaVerificareSpecialist?: boolean;
  surse: string[];
}

export type TipSectiune =
  | 'rezumat'
  | 'continut'
  | 'normal'
  | 'actiune'
  | 'evitat'
  | 'medic'
  | 'urgent'
  | 'apel112'
  | 'faq'
  | 'altele';

export interface Sectiune {
  titlu: string;
  id: string;
  tip: TipSectiune;
  corp: string;
}

export interface Articol {
  antet: Antet;
  corp: string;
  sectiuni: Sectiune[];
}

export function slugify(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Normalizare pentru căutare: fără diacritice, litere mici. */
export function normalizeaza(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function valoareYaml(v: string): string | string[] | boolean | number {
  const s = v.trim();
  if (s.startsWith('[') && s.endsWith(']')) {
    const interior = s.slice(1, -1).trim();
    return interior ? interior.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')) : [];
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  return s.replace(/^["']|["']$/g, '');
}

export function parseazaAntet(sursa: string): { date: Record<string, unknown>; corp: string } {
  const text = sursa.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { date: {}, corp: text };
  const sf = text.indexOf('\n---', 4);
  if (sf === -1) return { date: {}, corp: text };
  const bloc = text.slice(4, sf);
  const corp = text.slice(sf + 4).replace(/^\n+/, '');
  const date: Record<string, unknown> = {};
  for (const linie of bloc.split('\n')) {
    const m = /^([A-Za-z][\w-]*):\s?(.*)$/.exec(linie);
    if (m) date[m[1]] = valoareYaml(m[2]);
  }
  return { date, corp };
}

export function serializeazaAntet(a: Antet): string {
  const ordine: (keyof Antet)[] = [
    'titlu', 'slug', 'categorie', 'ordine', 'pictograma', 'rezumat', 'status', 'versiune', 'actualizat',
    'revizuireLa', 'autor', 'evaluator', 'aprobatDe', 'aprobatLa', 'necesitaVerificareSpecialist', 'surse',
  ];
  const linii = ordine
    .filter((k) => a[k] !== undefined)
    .map((k) => {
      const v = a[k];
      if (Array.isArray(v)) return `${k}: [${v.join(', ')}]`;
      return `${k}: ${String(v ?? '').replace(/\n/g, ' ')}`;
    });
  return `---\n${linii.join('\n')}\n---\n`;
}

export function normalizeazaAntet(d: Record<string, unknown>, slugImplicit = ''): Antet {
  const str = (k: string) => (d[k] === undefined || d[k] === null ? '' : String(d[k]));
  const status = (STATUSURI as readonly string[]).includes(str('status')) ? (str('status') as Status) : 'ciorna';
  return {
    titlu: str('titlu'),
    slug: str('slug') || slugImplicit,
    categorie: str('categorie'),
    ordine: Number(d.ordine ?? 999),
    pictograma: str('pictograma') || 'file-text',
    rezumat: str('rezumat'),
    status,
    versiune: str('versiune') || '0.1',
    actualizat: str('actualizat'),
    revizuireLa: str('revizuireLa'),
    autor: str('autor'),
    evaluator: str('evaluator'),
    aprobatDe: str('aprobatDe') || undefined,
    aprobatLa: str('aprobatLa') || undefined,
    necesitaVerificareSpecialist: d.necesitaVerificareSpecialist === true,
    surse: Array.isArray(d.surse) ? (d.surse as string[]) : [],
  };
}

export function tipSectiune(titlu: string): TipSectiune {
  const t = normalizeaza(titlu);
  if (t.startsWith('pe scurt')) return 'rezumat';
  if (t.includes('evaluare urgenta') || t.includes('aceeasi zi')) return 'urgent';
  if (t.startsWith('semne de alarma') || t.includes('112')) return 'apel112';
  if (t.startsWith('cand contactati')) return 'medic';
  if (t.startsWith('ce este normal')) return 'normal';
  if (t.startsWith('ce pot face') || t.startsWith('ce trebuie sa faca')) return 'actiune';
  if (t.startsWith('ce trebuie evitat')) return 'evitat';
  if (t.startsWith('intrebari frecvente')) return 'faq';
  if (t.startsWith('ce trebuie sa stiti')) return 'continut';
  return 'altele';
}

export function imparteSectiuni(corp: string): Sectiune[] {
  const rezultat: Sectiune[] = [];
  const parti = ('\n' + corp).split(/\n## /);
  for (const p of parti.slice(1)) {
    const nl = p.indexOf('\n');
    const titlu = (nl === -1 ? p : p.slice(0, nl)).trim();
    const continut = nl === -1 ? '' : p.slice(nl + 1).trim();
    rezultat.push({ titlu, id: slugify(titlu), tip: tipSectiune(titlu), corp: continut });
  }
  return rezultat;
}

export function parseazaArticol(sursa: string, slugImplicit = ''): Articol {
  const { date, corp } = parseazaAntet(sursa);
  return { antet: normalizeazaAntet(date, slugImplicit), corp, sectiuni: imparteSectiuni(corp) };
}

export interface IntrebareFrecventa {
  intrebare: string;
  raspuns: string;
  articol: string;
  titluArticol: string;
}

export function extrageIntrebari(a: Articol): IntrebareFrecventa[] {
  const faq = a.sectiuni.find((s) => s.tip === 'faq');
  if (!faq) return [];
  return ('\n' + faq.corp)
    .split(/\n### /)
    .slice(1)
    .map((bloc) => {
      const nl = bloc.indexOf('\n');
      return {
        intrebare: bloc.slice(0, nl === -1 ? undefined : nl).trim(),
        raspuns: nl === -1 ? '' : bloc.slice(nl + 1).trim(),
        articol: a.antet.slug,
        titluArticol: a.antet.titlu,
      };
    });
}

/** Subtitlurile (###) dintr-o secțiune, pentru cuprins și căutare. */
export function subtitluri(corp: string): { titlu: string; id: string }[] {
  return [...corp.matchAll(/^### (.+)$/gm)].map((m) => ({ titlu: m[1].trim(), id: slugify(m[1]) }));
}

/** Text simplu (fără marcaje Markdown) pentru căutare și fragmente. */
export function textSimplu(md: string): string {
  return md
    .replace(/^\|?[-:| ]+\|?$/gm, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>#|]/g, ' ')
    .replace(/^\s*[-\d.]+\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface IntrareIndex {
  slug: string;
  titluArticol: string;
  titlu: string;
  ancora: string;
  text: string;
}

/** Construiește intrări de căutare la nivel de subsecțiune (### sau ##). */
export function indexArticol(a: Articol): IntrareIndex[] {
  const intrari: IntrareIndex[] = [];
  for (const s of a.sectiuni) {
    const blocuri = ('\n' + s.corp).split(/\n### /);
    const intro = blocuri[0].trim();
    if (intro) intrari.push({ slug: a.antet.slug, titluArticol: a.antet.titlu, titlu: s.titlu, ancora: s.id, text: textSimplu(intro) });
    for (const b of blocuri.slice(1)) {
      const nl = b.indexOf('\n');
      const titlu = (nl === -1 ? b : b.slice(0, nl)).trim();
      intrari.push({
        slug: a.antet.slug,
        titluArticol: a.antet.titlu,
        titlu,
        ancora: slugify(titlu),
        text: textSimplu(nl === -1 ? '' : b.slice(nl + 1)),
      });
    }
  }
  return intrari;
}

export interface RezultatCautare extends IntrareIndex {
  scor: number;
  fragment: string;
}

export function cauta(index: IntrareIndex[], interogare: string, limita = 20): RezultatCautare[] {
  const termeni = normalizeaza(interogare)
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (!termeni.length) return [];
  const rezultate: RezultatCautare[] = [];
  for (const i of index) {
    const titlu = normalizeaza(i.titlu + ' ' + i.titluArticol);
    const text = normalizeaza(i.text);
    let scor = 0;
    let toti = true;
    for (const t of termeni) {
      const inTitlu = titlu.includes(t);
      const inText = text.includes(t);
      if (!inTitlu && !inText) {
        toti = false;
        break;
      }
      scor += (inTitlu ? 5 : 0) + (inText ? 1 : 0);
    }
    if (!toti) continue;
    const poz = text.indexOf(termeni[0]);
    const start = Math.max(0, poz - 60);
    const fragment = (start > 0 ? '…' : '') + i.text.slice(start, start + 180) + (i.text.length > start + 180 ? '…' : '');
    rezultate.push({ ...i, scor, fragment });
  }
  return rezultate.sort((a, b) => b.scor - a.scor).slice(0, limita);
}

/** Articole care necesită atenție editorială. */
export function necesitaRevizuire(a: Antet, azi: string): string[] {
  const motive: string[] = [];
  if (a.revizuireLa && a.revizuireLa <= azi) motive.push('termenul de revizuire a trecut');
  if (a.status === 'publicat' && (!a.evaluator || !a.aprobatDe)) motive.push('publicat fără evaluator sau aprobare');
  if (!a.surse.length) motive.push('fără referințe');
  if (a.necesitaVerificareSpecialist) motive.push('necesită verificare de specialist');
  return motive;
}

/** Regula editorială: un articol poate fi publicat doar cu evaluator și aprobare medicală. */
export function poateFiPublicat(a: Antet): { ok: boolean; motiv?: string } {
  if (!a.evaluator) return { ok: false, motiv: 'Lipsește evaluatorul medical.' };
  if (!a.aprobatDe || !a.aprobatLa) return { ok: false, motiv: 'Lipsește aprobarea unui medic autorizat (aprobatDe, aprobatLa).' };
  if (a.necesitaVerificareSpecialist) return { ok: false, motiv: 'Materialul necesită verificarea unui specialist.' };
  return { ok: true };
}
