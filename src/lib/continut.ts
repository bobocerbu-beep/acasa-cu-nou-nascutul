import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { site } from '@/config/site';
import {
  type Articol,
  type Antet,
  type IntrareIndex,
  type IntrebareFrecventa,
  extrageIntrebari,
  indexArticol,
  parseazaArticol,
} from '@/lib/continut-parser';

export const DIR_CONTINUT = path.join(process.cwd(), 'content');
export const DIR_ARTICOLE = path.join(DIR_CONTINUT, 'articole');
export const DIR_VERSIUNI = path.join(DIR_CONTINUT, '.versiuni');
export const DIR_DATE = path.join(DIR_CONTINUT, 'date');

export interface Sursa {
  org: string;
  titlu: string;
  an?: number;
  url: string;
  nota?: string;
  verificat: boolean;
}

/** Statusurile vizibile publicului. În modul previzualizare se văd și ciornele (cu banner). */
export function estePublic(a: Antet): boolean {
  if (a.status === 'arhivat') return false;
  if (a.status === 'publicat') return true;
  return site.afiseazaCiorne;
}

export async function toateArticolele(): Promise<Articol[]> {
  const fisiere = (await fs.readdir(DIR_ARTICOLE)).filter((f) => f.endsWith('.mdx'));
  const articole = await Promise.all(
    fisiere.map(async (f) => parseazaArticol(await fs.readFile(path.join(DIR_ARTICOLE, f), 'utf8'), f.slice(0, -4))),
  );
  return articole.sort((a, b) => a.antet.ordine - b.antet.ordine);
}

export async function articolePublice(): Promise<Articol[]> {
  return (await toateArticolele()).filter((a) => estePublic(a.antet));
}

export function slugValid(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function citesteArticol(slug: string): Promise<Articol | null> {
  if (!slugValid(slug)) return null;
  try {
    return parseazaArticol(await fs.readFile(path.join(DIR_ARTICOLE, `${slug}.mdx`), 'utf8'), slug);
  } catch {
    return null;
  }
}

export async function citesteSursaBruta(slug: string): Promise<string | null> {
  if (!slugValid(slug)) return null;
  try {
    return await fs.readFile(path.join(DIR_ARTICOLE, `${slug}.mdx`), 'utf8');
  } catch {
    return null;
  }
}

export async function citesteDate<T>(nume: string): Promise<T> {
  if (!/^[a-z0-9-]+$/.test(nume)) throw new Error('Nume de fișier invalid');
  return JSON.parse(await fs.readFile(path.join(DIR_DATE, `${nume}.json`), 'utf8')) as T;
}

export async function surse(): Promise<Record<string, Sursa>> {
  const brut = await citesteDate<Record<string, Sursa | string>>('surse');
  const rezultat: Record<string, Sursa> = {};
  for (const [k, v] of Object.entries(brut)) if (!k.startsWith('_') && typeof v === 'object') rezultat[k] = v;
  return rezultat;
}

export async function indexCautare(): Promise<IntrareIndex[]> {
  return (await articolePublice()).flatMap(indexArticol);
}

export async function intrebariFrecvente(): Promise<IntrebareFrecventa[]> {
  return (await articolePublice()).flatMap(extrageIntrebari);
}
