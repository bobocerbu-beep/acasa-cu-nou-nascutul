import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parseData, varstaCopil, varstaCorectata, pierderePonderala, reperScutece, evaluareScutece,
  calendarPersonal, perioadaPentruZile, textZile, textSaptamani,
} from '../src/lib/calculatoare.ts';

const azi = parseData('2026-12-01')!;

test('parseData respinge date invalide', () => {
  assert.equal(parseData('2026-02-30'), null);
  assert.equal(parseData('01.12.2026'), null);
  assert.ok(parseData('2024-02-29'));
});

test('plural românesc', () => {
  assert.equal(textZile(1), '1 zi');
  assert.equal(textZile(5), '5 zile');
  assert.equal(textZile(20), '20 de zile');
  assert.equal(textZile(101), '101 zile');
  assert.equal(textSaptamani(1), '1 săptămână');
});

test('vârsta copilului', () => {
  const r = varstaCopil('2026-11-24', azi);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.valoare.zile, 7);
    assert.equal(r.valoare.ziuaDeViata, 8);
    assert.equal(r.valoare.text, '7 zile');
  }
  const r2 = varstaCopil('2026-10-01', azi);
  assert.ok(r2.ok && r2.valoare.luni === 2 && r2.valoare.text === '8 săptămâni și 5 zile');
  assert.equal(varstaCopil('2026-12-05', azi).ok, false);
});

test('vârsta corectată: 32 săpt., 3 luni cronologic', () => {
  const r = varstaCorectata('2026-09-01', 32, 0, azi);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.valoare.cronologicaZile, 91);
    assert.equal(r.valoare.corectataZile, 91 - 56);
    assert.equal(r.valoare.seAplica, true);
    assert.equal(r.valoare.inainteDeTermen, false);
  }
});

test('vârsta corectată înainte de termen', () => {
  const r = varstaCorectata('2026-11-17', 28, 3, azi);
  assert.ok(r.ok && r.valoare.inainteDeTermen && r.valoare.textCorectata.startsWith('încă'));
});

test('vârsta corectată nu se aplică la termen și validează VG', () => {
  const r = varstaCorectata('2026-11-01', 39, 0, azi);
  assert.ok(r.ok && r.valoare.seAplica === false);
  assert.equal(varstaCorectata('2026-11-01', 20, 0, azi).ok, false);
  assert.equal(varstaCorectata('2026-11-01', 30, 7, azi).ok, false);
});

test('pierdere ponderală – categorii', () => {
  const cat = (n: number, a: number) => {
    const r = pierderePonderala(n, a);
    assert.ok(r.ok);
    return r.ok ? r.valoare : null!;
  };
  assert.equal(cat(3500, 3300).procentPierdere, 5.7);
  assert.equal(cat(3500, 3300).categorie, 'pana-la-7');
  assert.equal(cat(3500, 3220).categorie, 'intre-7-si-10'); // 8%
  assert.equal(cat(3500, 3150).categorie, 'intre-7-si-10'); // exact 10%
  assert.equal(cat(3500, 3100).categorie, 'peste-10');
  assert.equal(cat(3500, 3600).categorie, 'castig');
  assert.equal(pierderePonderala(3500, 0).ok, false);
});

test('pierdere ponderală – greutate nerecuperată la 2 săptămâni', () => {
  const r = pierderePonderala(3500, 3450, 16);
  assert.ok(r.ok && r.valoare.avertizari.length === 1);
});

test('repere scutece', () => {
  assert.equal(reperScutece(1).ude, 1);
  assert.equal(reperScutece(3).ude, 3);
  assert.equal(reperScutece(5).ude, 5);
  assert.equal(reperScutece(10).ude, 6);
  assert.equal(evaluareScutece(7, 4, true), 'sub-reper');
  assert.equal(evaluareScutece(7, 4, false), 'zi-in-curs');
  assert.equal(evaluareScutece(7, 6, false), 'la-reper');
});

test('calendar personal', () => {
  const ev = JSON.parse(readFileSync(new URL('../content/date/calendar.json', import.meta.url), 'utf8')).evenimente;
  const r = calendarPersonal('2026-11-01', ev, azi);
  assert.ok(r.ok);
  if (r.ok) {
    const doua = r.valoare.find((e) => e.id === 'vacc-2luni')!;
    assert.equal(doua.dataText, '1 ian. 2027');
    assert.equal(r.valoare[0].stare, 'trecut');
  }
});

test('ghid cronologic acoperă toate zilele 0–92 fără goluri', () => {
  const g = JSON.parse(readFileSync(new URL('../content/date/ghid-cronologic.json', import.meta.url), 'utf8')).perioade;
  for (let z = 0; z <= 92; z++) assert.ok(perioadaPentruZile(g, z), `ziua ${z}`);
  assert.equal(perioadaPentruZile(g, 0)!.id, 'ziua-1');
  assert.equal(perioadaPentruZile(g, 10)!.id, 'saptamana-2');
  assert.equal(perioadaPentruZile(g, -1), undefined);
});
