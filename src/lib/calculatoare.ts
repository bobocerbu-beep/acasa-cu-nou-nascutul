/**
 * Calculatoare pure (fără DOM, fără dependențe), folosite de instrumentele interactive
 * și testate în tests/calculatoare.test.ts.
 *
 * Regulă: aceste funcții descriu valori și repere orientative. NU stabilesc diagnostice,
 * doze sau tratamente și nu pot fi folosite pentru a amâna un consult medical.
 */

export const ZI_MS = 86_400_000;

/** Transformă „AAAA-LL-ZZ” într-o dată UTC la miezul nopții (evită problemele de fus orar). */
export function parseData(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const [an, luna, zi] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(an, luna - 1, zi));
  if (d.getUTCFullYear() !== an || d.getUTCMonth() !== luna - 1 || d.getUTCDate() !== zi) return null;
  return d;
}

export function formatData(d: Date): string {
  const luni = ['ian.', 'feb.', 'mar.', 'apr.', 'mai', 'iun.', 'iul.', 'aug.', 'sept.', 'oct.', 'nov.', 'dec.'];
  return `${d.getUTCDate()} ${luni[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function azUTC(acum: Date = new Date()): Date {
  return new Date(Date.UTC(acum.getFullYear(), acum.getMonth(), acum.getDate()));
}

export function adaugaZile(d: Date, zile: number): Date {
  return new Date(d.getTime() + zile * ZI_MS);
}

export function diferentaZile(de: Date, pana: Date): number {
  return Math.round((pana.getTime() - de.getTime()) / ZI_MS);
}

function plural(n: number, unu: string, multe: string): string {
  if (n === 1) return `1 ${unu}`;
  // În română: 20 sau mai mult (și terminațiile 00–19 excluse) primesc „de”.
  const rest = n % 100;
  const de = n >= 20 && !(rest >= 1 && rest <= 19) ? 'de ' : '';
  return `${n} ${de}${multe}`;
}

export function textZile(n: number): string {
  return plural(n, 'zi', 'zile');
}
export function textSaptamani(n: number): string {
  return plural(n, 'săptămână', 'săptămâni');
}
export function textLuni(n: number): string {
  return plural(n, 'lună', 'luni');
}

/* ------------------------------------------------------------------ */
/* Vârsta copilului                                                    */
/* ------------------------------------------------------------------ */

export interface VarstaCopil {
  zile: number;
  /** Ziua de viață, numărată de la 1 (ziua nașterii = ziua 1). */
  ziuaDeViata: number;
  saptamani: number;
  zileRest: number;
  luni: number;
  text: string;
}

export type Rezultat<T> = { ok: true; valoare: T } | { ok: false; eroare: string };

export function varstaCopil(dataNasterii: string, azi: Date = azUTC()): Rezultat<VarstaCopil> {
  const n = parseData(dataNasterii);
  if (!n) return { ok: false, eroare: 'Introduceți o dată validă.' };
  const zile = diferentaZile(n, azi);
  if (zile < 0) return { ok: false, eroare: 'Data nașterii nu poate fi în viitor.' };
  if (zile > 366 * 3) return { ok: false, eroare: 'Instrumentul este gândit pentru primii ani de viață.' };

  let luni = (azi.getUTCFullYear() - n.getUTCFullYear()) * 12 + (azi.getUTCMonth() - n.getUTCMonth());
  if (azi.getUTCDate() < n.getUTCDate()) luni -= 1;
  luni = Math.max(0, luni);

  const saptamani = Math.floor(zile / 7);
  const zileRest = zile % 7;
  let text: string;
  if (zile < 14) text = textZile(zile);
  else if (luni < 3) text = zileRest ? `${textSaptamani(saptamani)} și ${textZile(zileRest)}` : textSaptamani(saptamani);
  else text = textLuni(luni);

  return { ok: true, valoare: { zile, ziuaDeViata: zile + 1, saptamani, zileRest, luni, text } };
}

/* ------------------------------------------------------------------ */
/* Vârsta corectată                                                    */
/* ------------------------------------------------------------------ */

export interface VarstaCorectata {
  cronologicaZile: number;
  corectataZile: number;
  /** Vârsta postmenstruală, în zile (VG la naștere + vârsta cronologică). */
  postmenstrualaZile: number;
  inainteDeTermen: boolean;
  textCronologica: string;
  textCorectata: string;
  textPostmenstruala: string;
  seAplica: boolean;
}

export function varstaCorectata(
  dataNasterii: string,
  vgSaptamani: number,
  vgZile = 0,
  azi: Date = azUTC(),
): Rezultat<VarstaCorectata> {
  const v = varstaCopil(dataNasterii, azi);
  if (!v.ok) return v;
  if (!Number.isInteger(vgSaptamani) || vgSaptamani < 22 || vgSaptamani > 42)
    return { ok: false, eroare: 'Vârsta gestațională trebuie să fie între 22 și 42 de săptămâni.' };
  if (!Number.isInteger(vgZile) || vgZile < 0 || vgZile > 6)
    return { ok: false, eroare: 'Zilele suplimentare trebuie să fie între 0 și 6.' };

  const vgTotal = vgSaptamani * 7 + vgZile;
  const crono = v.valoare.zile;
  const pm = vgTotal + crono;
  const corectata = pm - 280;
  const seAplica = vgTotal < 37 * 7;
  const textPm = `${textSaptamani(Math.floor(pm / 7))}${pm % 7 ? ` și ${textZile(pm % 7)}` : ''}`;

  return {
    ok: true,
    valoare: {
      cronologicaZile: crono,
      corectataZile: corectata,
      postmenstrualaZile: pm,
      inainteDeTermen: corectata < 0,
      textCronologica: v.valoare.text,
      textCorectata:
        corectata < 0
          ? `încă ${textSaptamani(Math.ceil(-corectata / 7))} până la termenul de 40 de săptămâni`
          : corectata < 14
            ? textZile(corectata)
            : `${textSaptamani(Math.floor(corectata / 7))}${corectata % 7 ? ` și ${textZile(corectata % 7)}` : ''}`,
      textPostmenstruala: textPm,
      seAplica,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Pierderea ponderală procentuală                                     */
/* ------------------------------------------------------------------ */

export type CategoriePondere = 'castig' | 'pana-la-7' | 'intre-7-si-10' | 'peste-10';

export interface Pondere {
  /** Pozitiv = pierdere; negativ = câștig față de greutatea de la naștere. */
  procentPierdere: number;
  diferentaGrame: number;
  categorie: CategoriePondere;
  mesaj: string;
  /** Mesaje suplimentare legate de ziua de viață (de ex. greutate nerecuperată la 14 zile). */
  avertizari: string[];
}

export const MESAJE_PONDERE: Record<CategoriePondere, string> = {
  castig: 'Greutatea actuală este peste greutatea de la naștere.',
  'pana-la-7': 'Scădere în limitele obișnuite pentru primele zile. Continuați să urmăriți mesele și scutecele.',
  'intre-7-si-10':
    'Scădere în zona în care alimentația merită verificată. Discutați cu medicul sau cu consultantul în lactație în următoarele 24 de ore.',
  'peste-10':
    'Scădere de peste 10%. Este necesară evaluarea medicală a copilului și a alimentației astăzi.',
};

export function pierderePonderala(gNastere: number, gActual: number, ziuaDeViata?: number): Rezultat<Pondere> {
  const valid = (g: number) => Number.isFinite(g) && g >= 400 && g <= 7000;
  if (!valid(gNastere) || !valid(gActual))
    return { ok: false, eroare: 'Introduceți greutățile în grame, între 400 și 7000.' };

  const dif = gNastere - gActual;
  const procent = Math.round((dif / gNastere) * 1000) / 10;
  let categorie: CategoriePondere;
  if (procent <= 0) categorie = 'castig';
  else if (procent < 7) categorie = 'pana-la-7';
  else if (procent <= 10) categorie = 'intre-7-si-10';
  else categorie = 'peste-10';

  const avertizari: string[] = [];
  if (ziuaDeViata !== undefined && ziuaDeViata >= 15 && procent > 0)
    avertizari.push('Greutatea de la naștere nu a fost recuperată la 2 săptămâni: contactați medicul.');
  if (Math.abs(procent) > 25)
    avertizari.push('Diferența este neobișnuit de mare. Verificați valorile introduse.');

  return {
    ok: true,
    valoare: { procentPierdere: procent, diferentaGrame: dif, categorie, mesaj: MESAJE_PONDERE[categorie], avertizari },
  };
}

/* ------------------------------------------------------------------ */
/* Scutece ude – repere orientative (UNICEF Baby Friendly)             */
/* ------------------------------------------------------------------ */

export interface ReperScutece {
  ude: number;
  scaune: number;
  descriereScaun: string;
}

export function reperScutece(ziuaDeViata: number): ReperScutece {
  if (ziuaDeViata <= 1) return { ude: 1, scaune: 1, descriereScaun: 'meconiu negru-verzui' };
  if (ziuaDeViata === 2) return { ude: 2, scaune: 1, descriereScaun: 'meconiu' };
  if (ziuaDeViata <= 4) return { ude: 3, scaune: 2, descriereScaun: 'scaun de tranziție, verde-maroniu' };
  if (ziuaDeViata <= 6) return { ude: 5, scaune: 2, descriereScaun: 'scaun galben' };
  return { ude: 6, scaune: 2, descriereScaun: 'scaun galben' };
}

export type StareScutece = 'sub-reper' | 'la-reper' | 'zi-in-curs';

/**
 * Compară numărul de scutece cu reperul. Pentru ziua curentă, un număr mic poate însemna
 * doar că ziua nu s-a terminat; de aceea întoarcem „zi-in-curs”.
 */
export function evaluareScutece(ziuaDeViata: number, ude: number, ziTerminata: boolean): StareScutece {
  const r = reperScutece(ziuaDeViata);
  if (ude >= r.ude) return 'la-reper';
  return ziTerminata ? 'sub-reper' : 'zi-in-curs';
}

/* ------------------------------------------------------------------ */
/* Calendar personal                                                   */
/* ------------------------------------------------------------------ */

export interface EvenimentCalendar {
  id: string;
  zi: number;
  eticheta: string;
  tip: string;
  unde: string;
  detalii: string;
}

export interface EvenimentDatat extends EvenimentCalendar {
  data: Date;
  dataText: string;
  stare: 'trecut' | 'curand' | 'viitor';
}

export function calendarPersonal(
  dataNasterii: string,
  evenimente: EvenimentCalendar[],
  azi: Date = azUTC(),
): Rezultat<EvenimentDatat[]> {
  const n = parseData(dataNasterii);
  if (!n) return { ok: false, eroare: 'Introduceți o dată validă.' };
  if (diferentaZile(n, azi) < -280) return { ok: false, eroare: 'Data este prea departe în viitor.' };
  const lista = evenimente
    .map((e) => {
      const data = adaugaZile(n, e.zi);
      const pana = diferentaZile(azi, data);
      const stare: EvenimentDatat['stare'] = pana < 0 ? 'trecut' : pana <= 14 ? 'curand' : 'viitor';
      return { ...e, data, dataText: formatData(data), stare };
    })
    .sort((a, b) => a.zi - b.zi);
  return { ok: true, valoare: lista };
}

/* ------------------------------------------------------------------ */
/* Ghid cronologic                                                     */
/* ------------------------------------------------------------------ */

export interface PerioadaGhid {
  id: string;
  deLa: number;
  panaLa: number;
}

/** Alege perioada din ghidul cronologic pentru o vârstă în zile (0 = ziua nașterii). */
export function perioadaPentruZile<T extends PerioadaGhid>(perioade: T[], zile: number): T | undefined {
  if (zile < 0) return undefined;
  return perioade.find((p) => zile >= p.deLa && zile <= p.panaLa) ?? (zile > 0 ? perioade[perioade.length - 1] : undefined);
}

/* ------------------------------------------------------------------ */
/* Formatare                                                           */
/* ------------------------------------------------------------------ */

export function numarRo(n: number, zecimale = 1): string {
  return n.toLocaleString('ro-RO', { minimumFractionDigits: zecimale, maximumFractionDigits: zecimale });
}
