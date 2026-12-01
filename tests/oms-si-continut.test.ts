import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { valoareLaZ, scorZ, pozitieGreutate, curbePercentile, cdfNormal, type DateOMS } from '../src/lib/oms.ts';
import {
  parseazaArticol, extrageIntrebari, indexArticol, cauta, poateFiPublicat, serializeazaAntet,
  parseazaAntet, normalizeazaAntet, necesitaRevizuire,
} from '../src/lib/continut-parser.ts';

const oms = JSON.parse(readFileSync(new URL('../content/date/oms-greutate-0-13-saptamani.json', import.meta.url), 'utf8'));
const date: DateOMS = { baieti: oms.baieti, fete: oms.fete };

test('LMS reproduce valorile -2/0/+2 SD tipărite de OMS', () => {
  for (const sex of ['baieti', 'fete'] as const) {
    for (const [s, m2, med, p2] of oms.controlSD[sex]) {
      const [, L, M, S] = date[sex][s];
      assert.equal(Math.round(valoareLaZ(L, M, S, -2) * 10) / 10, m2, `${sex} sapt ${s} -2SD`);
      assert.equal(Math.round(M * 10) / 10, med, `${sex} sapt ${s} mediana`);
      assert.equal(Math.round(valoareLaZ(L, M, S, 2) * 10) / 10, p2, `${sex} sapt ${s} +2SD`);
    }
  }
});

test('scorZ este inversa lui valoareLaZ', () => {
  const [, L, M, S] = date.fete[6];
  for (const z of [-2.5, -1, 0, 1.3]) assert.ok(Math.abs(scorZ(L, M, S, valoareLaZ(L, M, S, z)) - z) < 1e-9);
});

test('mediana are percentila 50', () => {
  const p = pozitieGreutate(date, 'baieti', 0, 3.3464)!;
  assert.equal(p.percentila, 50);
  assert.ok(Math.abs(cdfNormal(1.96) - 0.975) < 1e-4);
  assert.equal(pozitieGreutate(date, 'baieti', 200, 5), null);
});

test('curbele percentile sunt crescătoare', () => {
  for (const r of curbePercentile(date, 'fete')) assert.ok(r.p3 < r.p15 && r.p15 < r.p50 && r.p50 < r.p85 && r.p85 < r.p97);
});

const dir = new URL('../content/articole/', import.meta.url);
const fisiere = readdirSync(dir).filter((f) => f.endsWith('.mdx'));
const surse = JSON.parse(readFileSync(new URL('../content/date/surse.json', import.meta.url), 'utf8'));
const SECTIUNI_OBLIGATORII = ['rezumat', 'normal', 'actiune', 'evitat', 'medic', 'urgent', 'faq'];

test('există 16 articole (modulele A–P)', () => {
  assert.equal(fisiere.length, 16);
});

for (const f of fisiere) {
  test(`articol ${f}: structură, antet, surse, siguranță MDX`, () => {
    const src = readFileSync(new URL(f, dir), 'utf8');
    const a = parseazaArticol(src, f.replace('.mdx', ''));
    assert.equal(a.antet.slug + '.mdx', f);
    assert.ok(a.antet.titlu && a.antet.rezumat);
    assert.equal(a.antet.status, 'ciorna', 'toate materialele rămân ciornă până la validare');
    const tipuri = new Set(a.sectiuni.map((s) => s.tip));
    for (const t of SECTIUNI_OBLIGATORII) assert.ok(tipuri.has(t as never), `lipsește secțiunea ${t}`);
    assert.ok(extrageIntrebari(a).length >= 2, 'cel puțin 2 întrebări frecvente');
    for (const s of a.antet.surse) assert.ok(surse[s], `sursă necunoscută: ${s}`);
    // Caractere care ar rupe compilarea MDX în text.
    assert.ok(!/[<{}]/.test(a.corp), 'corpul conține < { } – nepermis în MDX');
    assert.equal(poateFiPublicat(a.antet).ok, false, 'fără evaluator nu se poate publica');
  });
}

test('căutarea găsește fără diacritice', () => {
  const index = fisiere.flatMap((f) => indexArticol(parseazaArticol(readFileSync(new URL(f, dir), 'utf8'))));
  const r = cauta(index, 'bont ombilical');
  assert.ok(r.length > 0 && r[0].slug === 'igiena-si-ingrijirea');
  assert.ok(cauta(index, 'icterul').some((x) => x.slug === 'icterul-neonatal'));
  assert.equal(cauta(index, 'x').length, 0);
});

test('antetul se serializează și se reparsează identic', () => {
  const a = parseazaArticol(readFileSync(new URL('somnul.mdx', dir), 'utf8')).antet;
  const b = normalizeazaAntet(parseazaAntet(serializeazaAntet(a) + '\ncorp').date);
  assert.deepEqual(b, a);
});

test('reguli editoriale', () => {
  const a = parseazaArticol(readFileSync(new URL('somnul.mdx', dir), 'utf8')).antet;
  assert.ok(necesitaRevizuire({ ...a, revizuireLa: '2020-01-01' }, '2026-12-01').length > 0);
  assert.equal(poateFiPublicat({ ...a, evaluator: 'Dr. X', aprobatDe: 'Dr. X', aprobatLa: '2026-12-01' }).ok, true);
});
