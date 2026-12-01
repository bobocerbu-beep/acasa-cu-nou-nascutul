#!/usr/bin/env node
// Compară valorile L, M, S din content/date/oms-greutate-0-13-saptamani.json cu un CSV exportat
// din fișierul Excel oficial OMS (coloanele Week, L, M, S, ...).
// Utilizare: npm run verifica:oms -- wfa_boys_0-to-13-weeks.csv baieti
import { readFileSync } from 'node:fs';

const [fisier, sex = 'baieti'] = process.argv.slice(2);
if (!fisier || !['baieti', 'fete'].includes(sex)) {
  console.error('Utilizare: npm run verifica:oms -- <fisier.csv> <baieti|fete>');
  process.exit(1);
}
const date = JSON.parse(readFileSync(new URL('../content/date/oms-greutate-0-13-saptamani.json', import.meta.url), 'utf8'))[sex];
const randuri = readFileSync(fisier, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(/[;,\t]/).map(Number));
let erori = 0;
for (const r of randuri) {
  const local = date.find((d) => d[0] === r[0]);
  if (!local) { console.log(`Săptămâna ${r[0]}: lipsește în fișierul local`); erori++; continue; }
  for (let i = 1; i <= 3; i++) {
    if (Math.abs(local[i] - r[i]) > 1e-4) { console.log(`Săptămâna ${r[0]}, coloana ${'LMS'[i - 1]}: local ${local[i]} ≠ OMS ${r[i]}`); erori++; }
  }
}
console.log(erori ? `\n${erori} diferențe găsite.` : `\nToate cele ${randuri.length} rânduri coincid. Puteți seta "verificat": true.`);
process.exit(erori ? 1 : 0);
