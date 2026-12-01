#!/usr/bin/env node
/**
 * Generează o previzualizare statică, într-un singur fișier HTML, din ACELEAȘI fișiere de conținut
 * (content/) și ACEEAȘI logică de calcul (src/lib/*.ts, transpilate) ca aplicația Next.js.
 * Folosită pentru verificarea rapidă pe telefon, fără server. Ieșire: previzualizare/index.html
 */
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseazaArticol, extrageIntrebari, indexArticol, slugify } from '../src/lib/continut-parser.ts';

const radacina = new URL('../', import.meta.url);
const citeste = (p) => readFileSync(new URL(p, radacina), 'utf8');
const json = (p) => JSON.parse(citeste(p));

/* ---------- TypeScript → JS pentru logica partajată ---------- */
const require = createRequire(import.meta.url);
let ts;
try { ts = require('typescript'); } catch { ts = require('/opt/node22/lib/node_modules/typescript'); }
const transpileaza = (p) =>
  ts.transpileModule(citeste(p), { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } })
    .outputText.replace(/^export /gm, '').replace(/^import .*$/gm, '');
const logica = ['src/lib/calculatoare.ts', 'src/lib/oms.ts'].map(transpileaza).join('\n')
  + '\n' + transpileaza('src/lib/continut-parser.ts');

/* ---------- Markdown minimal (subsetul folosit în conținut) ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(t) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, a, h) => `<a href="${h}" target="_blank" rel="noopener">${a}</a>`);
}
function md(src) {
  const linii = src.replace(/\r/g, '').split('\n');
  let html = '';
  let i = 0;
  while (i < linii.length) {
    const l = linii[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('### ')) { const t = l.slice(4).trim(); html += `<h3 id="s-${slugify(t)}">${inline(t)}</h3>`; i++; continue; }
    if (l.startsWith('|')) {
      const rows = [];
      while (i < linii.length && linii[i].startsWith('|')) rows.push(linii[i++]);
      const cel = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const cap = cel(rows[0]);
      const corp = rows.slice(2).map(cel);
      html += `<div class="tabel" tabindex="0"><table><thead><tr>${cap.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${corp
        .map((r) => `<tr>${r.map((c, k) => `<td data-l="${esc(cap[k] ?? '')}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    if (/^- /.test(l)) {
      let li = '';
      while (i < linii.length && /^- /.test(linii[i])) li += `<li>${inline(linii[i++].slice(2))}</li>`;
      html += `<ul>${li}</ul>`;
      continue;
    }
    if (/^\d+\. /.test(l)) {
      let li = '';
      while (i < linii.length && /^\d+\. /.test(linii[i])) li += `<li>${inline(linii[i++].replace(/^\d+\. /, ''))}</li>`;
      html += `<ol>${li}</ol>`;
      continue;
    }
    let p = l;
    i++;
    while (i < linii.length && linii[i].trim() && !/^(### |\||- |\d+\. )/.test(linii[i])) p += ' ' + linii[i++];
    html += `<p>${inline(p)}</p>`;
  }
  return html;
}

/* ---------- Conținut ---------- */
const dir = new URL('content/articole/', radacina);
const articole = readdirSync(dir).filter((f) => f.endsWith('.mdx'))
  .map((f) => parseazaArticol(readFileSync(new URL(f, dir), 'utf8'), f.slice(0, -4)))
  .sort((a, b) => a.antet.ordine - b.antet.ordine);

const A = articole.map((a) => ({
  antet: a.antet,
  sectiuni: a.sectiuni.map((s) => ({ titlu: s.titlu, id: s.id, tip: s.tip, html: s.tip === 'faq' ? '' : md(s.corp) })),
  faq: extrageIntrebari(a).map((q) => ({ q: q.intrebare, html: md(q.raspuns) })),
}));
const index = articole.flatMap(indexArticol);
const surseBrut = json('content/date/surse.json');
delete surseBrut._info;
const DATE = {
  articole: A,
  index,
  surse: surseBrut,
  ghid: json('content/date/ghid-cronologic.json'),
  calendar: json('content/date/calendar.json'),
  liste: json('content/date/checklisturi.json').liste,
  culori: json('content/date/culori-scaun.json'),
  oms: json('content/date/oms-greutate-0-13-saptamani.json'),
};

const sablon = citeste('scripts/previzualizare-sablon.html')
  .replace('/*__DATE__*/', `const DATE = ${JSON.stringify(DATE).replace(/</g, '\\u003c')};`)
  .replace('/*__LOGICA__*/', logica);

mkdirSync(new URL('previzualizare/', radacina), { recursive: true });
writeFileSync(new URL('previzualizare/index.html', radacina), sablon);
console.log(`previzualizare/index.html: ${(sablon.length / 1024).toFixed(0)} KB, ${A.length} articole, ${index.length} intrări de căutare`);
