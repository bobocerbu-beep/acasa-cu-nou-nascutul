/**
 * Metoda LMS a OMS pentru curbele de creștere (greutate pentru vârstă, 0–13 săptămâni).
 * Datele vin din content/date/oms-greutate-0-13-saptamani.json.
 */

export type RandLMS = [saptamana: number, L: number, M: number, S: number];

export interface DateOMS {
  baieti: RandLMS[];
  fete: RandLMS[];
}

export type Sex = 'baieti' | 'fete';

/** Valoarea măsurătorii pentru un scor z dat. */
export function valoareLaZ(L: number, M: number, S: number, z: number): number {
  if (L === 0) return M * Math.exp(S * z);
  return M * Math.pow(1 + L * S * z, 1 / L);
}

/** Scorul z al unei măsurători. (OMS aplică o ajustare suplimentară peste |z|>3; nu o folosim pentru afișare.) */
export function scorZ(L: number, M: number, S: number, x: number): number {
  if (L === 0) return Math.log(x / M) / S;
  return (Math.pow(x / M, L) - 1) / (L * S);
}

/** Funcția de repartiție normală standard (aproximare Abramowitz–Stegun 26.2.17). */
export function cdfNormal(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

export function percentila(z: number): number {
  return Math.round(cdfNormal(z) * 1000) / 10;
}

/** L, M, S interpolate liniar pentru o vârstă în zile (0–91). */
export function lmsLaZile(date: DateOMS, sex: Sex, zile: number): [number, number, number] | null {
  const rand = date[sex];
  const sapt = zile / 7;
  if (sapt < 0 || sapt > rand[rand.length - 1][0]) return null;
  const i = Math.min(Math.floor(sapt), rand.length - 2);
  const f = sapt - rand[i][0];
  const a = rand[i];
  const b = rand[i + 1];
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
}

export interface PunctCurba {
  saptamana: number;
  p3: number;
  p15: number;
  p50: number;
  p85: number;
  p97: number;
}

const Z = { p3: -1.880794, p15: -1.036433, p50: 0, p85: 1.036433, p97: 1.880794 };

/** Liniile de percentilă 3, 15, 50, 85, 97 (kg) pentru fiecare săptămână. */
export function curbePercentile(date: DateOMS, sex: Sex): PunctCurba[] {
  return date[sex].map(([s, L, M, S]) => ({
    saptamana: s,
    p3: valoareLaZ(L, M, S, Z.p3),
    p15: valoareLaZ(L, M, S, Z.p15),
    p50: M,
    p85: valoareLaZ(L, M, S, Z.p85),
    p97: valoareLaZ(L, M, S, Z.p97),
  }));
}

export interface PozitieMasurare {
  z: number;
  percentila: number;
}

export function pozitieGreutate(date: DateOMS, sex: Sex, zile: number, kg: number): PozitieMasurare | null {
  const lms = lmsLaZile(date, sex, zile);
  if (!lms || !(kg > 0)) return null;
  const z = scorZ(lms[0], lms[1], lms[2], kg);
  return { z: Math.round(z * 100) / 100, percentila: percentila(z) };
}
