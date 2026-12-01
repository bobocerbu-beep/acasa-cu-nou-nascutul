# Acasă cu nou-născutul

Platformă web gratuită, fără cont și fără reclame, cu informații medicale bazate pe dovezi pentru părinți, după externarea din maternitate (primele 28 de zile, cu informații suplimentare până la 3 luni).

> **Stadiul conținutului:** toate cele 16 articole au statusul **ciornă**. Ele nu sunt publicate ca material aprobat până când nu le validează un medic neonatolog (vezi „Fluxul editorial”).

## Ce conține

| Zonă | Detalii |
|---|---|
| Pagina principală | mesaj introductiv, căutare, panou permanent cu semnele de alarmă, teme pe carduri, ghid zi cu zi, instrumente, calendar, întrebări frecvente, autori/evaluatori |
| 16 module medicale (A–P) | `content/articole/*.mdx`, cu structura obligatorie: pe scurt, ce trebuie să știți, ce este normal, ce pot face părinții, ce trebuie evitat, când contactați medicul, când este nevoie de evaluare urgentă, întrebări frecvente, bibliografie, data actualizării, autor/evaluator |
| Semne de alarmă | `/semne-de-alarma`, buton roșu permanent în antet și bară fixă pe mobil (Semne de alarmă / Sună la 112) |
| Ghid cronologic | ziua 1, 2, 3, zilele 4–7, săptămâna 2, săptămânile 3–4, luna 2, luna 3 (`content/date/ghid-cronologic.json`) |
| Instrumente | vârsta copilului, vârsta corectată, pierderea ponderală procentuală, jurnal mese/alăptare/scutece, jurnalul greutății cu curbe OMS (Recharts), calendar orientativ, ghidul culorilor scaunului, 3 checklisturi, bibliotecă de întrebări |
| Confidențialitate | datele din instrumente stau doar în `localStorage`, cu prefixul `acasa:`; ștergere completă din pagina Confidențialitate |
| Administrare | `/admin`: autentificare, editare, statusuri, versiuni, restaurare, referințe, întrebări, jurnal de modificări, filtrul „necesită atenție” |
| PWA | manifest, pictograme, service worker cu pagina de urgență disponibilă offline |
| SEO | metadate, `sitemap.xml` (doar articolele publicate), `robots.txt`, JSON-LD `MedicalWebPage` / `FAQPage` |

Instrumentele nu pun diagnostice, nu calculează doze și nu recomandă tratamente. Nu există calculator de bilirubină. Ghidul culorilor scaunului nu acceptă fotografii.

## Tehnologii

Next.js 15 (App Router), TypeScript, Tailwind CSS 4, Lucide, MDX (`next-mdx-remote` + `remark-gfm`), Recharts, Node.js 22.18+. Fără bază de date: conținutul este în fișiere, iar datele personale nu părăsesc telefonul părintelui.

## Instalare locală

```bash
npm install
cp .env.example .env
npm run parola -- admin        # generează ADMIN_USERS și un SESSION_SECRET; copiați-le în .env
npm run dev                    # http://localhost:3000
```

Pentru testarea autentificării pe http (fără HTTPS) setați temporar `COOKIE_INSECURE=true`.

### Verificare

```bash
npm test          # 35 de teste: calculatoare, curbe OMS (LMS vs. tabelele tipărite), structura articolelor, căutare, reguli editoriale
npm run typecheck
npm run lint
npm run build
npm run previzualizare   # previzualizare/index.html – un singur fișier, din același conținut, pentru verificare pe telefon
```

Testele rulează cu runner-ul nativ Node (`node --test`), fără dependențe suplimentare.

## Configurare

- `src/config/site.ts`: numele instituției, sigla, contacte (inclusiv numere locale afișate pe pagina de urgență), echipa medicală. O persoană apare public numai cu `confirmat: true`, după confirmarea identității și cu acordul ei.
- `.env`: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_INSTITUTIE`, `NEXT_PUBLIC_SIGLA`, `AFISEAZA_CIORNE`, `ADMIN_USERS`, `SESSION_SECRET`.
- `AFISEAZA_CIORNE=true` afișează articolele nepublicate, cu banner „Ciornă – material neevaluat medical”. În producție, după aprobare: `false`. Pagina de semne de alarmă este afișată întotdeauna.

## Fluxul editorial

Statusuri: **ciornă → în evaluare → aprobat → publicat → arhivat** (tranzițiile permise sunt în `src/lib/editorial.ts`).

- Serverul refuză statusul „publicat” fără `evaluator`, `aprobatDe` și `aprobatLa`, ori dacă articolul are `necesitaVerificareSpecialist: true` (de exemplu „Primul ajutor”, care trebuie verificat de un specialist în resuscitare pediatrică conform ghidurilor ERC în vigoare).
- Fiecare salvare arhivează versiunea anterioară în `content/.versiuni/<articol>/` și scrie în `content/.versiuni/jurnal.jsonl`. Din editor puteți vedea și restaura orice versiune.
- „Necesită atenție” semnalează articolele cu termenul de revizuire depășit, fără referințe, publicate fără aprobare sau care așteaptă verificare de specialist.
- Referințele sunt în `content/date/surse.json`. Toate au `verificat: false` până când un medic deschide linkul și confirmă ediția curentă. Unele linkuri duc deocamdată la pagina generală a organizației și sunt marcate în câmpul `nota`.
- Întrebările frecvente se scriu în secțiunea `## Întrebări frecvente` a fiecărui articol (fiecare întrebare este un titlu `###`). Biblioteca publică le adună automat.

Articolele se pot edita și direct în fișiere (de exemplu, prin git). În text nu folosiți caracterele `<`, `{`, `}` (scrieți „sub”, „peste”); testul de structură le detectează.

### Curbele OMS

`content/date/oms-greutate-0-13-saptamani.json` conține valorile L, M, S (greutate pentru vârstă, 0–13 săptămâni, băieți și fete), transcrise din tabelele oficiale OMS. Testele confirmă că valorile reproduc −2 / 0 / +2 SD tipărite de OMS. Înainte de publicare, exportați fișierul Excel oficial în CSV și rulați:

```bash
npm run verifica:oms -- wfa_boys_0-to-13-weeks.csv baieti
npm run verifica:oms -- wfa_girls_0-to-13-weeks.csv fete
```

Apoi setați `"verificat": true`.

## Publicare pe server propriu sau NAS (Docker)

```bash
cp .env.example .env    # completați valorile
docker compose up -d --build
```

- Imaginea rulează testele și build-ul, apoi pornește serverul Next.js standalone ca utilizator neprivilegiat, cu sistemul de fișiere read-only (exceptând volumul `content/`).
- `./content` este montat ca volum: editările din administrare rămân pe disc și supraviețuiesc reconstruirii imaginii. Includeți acest dosar în backup.
- Funcționează pe x86_64 și ARM64. Pe Synology: Container Manager → Proiect → creați proiectul din dosarul aplicației (folosește `docker-compose.yml`).
- Puneți aplicația în spatele unui reverse proxy cu HTTPS (de exemplu, reverse proxy-ul din DSM sau Caddy/Nginx). Cookie-ul de administrare este `Secure` în producție, deci autentificarea necesită HTTPS.
- Variabilele de mediu se citesc la pornire. Dacă schimbați `NEXT_PUBLIC_*`, reconstruiți imaginea.

## Structura proiectului

```
content/
  articole/*.mdx           16 module medicale (antet + Markdown)
  date/*.json              referințe, ghid cronologic, calendar, checklisturi, culori scaun, OMS
  .versiuni/               creat automat: versiuni arhivate + jurnal
src/
  app/                     pagini publice, /admin, /api/admin, sitemap, robots, manifest
  components/              antet, bară de urgență, articol, instrumente, administrare
  config/site.ts           configurarea instituției
  lib/                     calculatoare, OMS (LMS), parser de conținut, sesiune, editorial, stocare locală
public/                    pictograme PWA, service worker
scripts/                   generare parolă, verificare OMS, previzualizare
tests/                     teste unitare (node --test)
```

## Înainte de lansare

- [ ] Fiecare articol: evaluat, aprobat (nume, dată), status „publicat”.
- [ ] „Primul ajutor”: verificat de un specialist conform ghidurilor ERC în vigoare.
- [ ] Referințe: deschise, ediție confirmată, `verificat: true`; linkurile generale înlocuite cu cele exacte.
- [ ] Calendarul național de vaccinare și screeningurile: verificate cu sursele MS/INSP pentru anul curent.
- [ ] Curbele OMS: verificate cu `npm run verifica:oms`.
- [ ] `src/config/site.ts`: instituție, contacte locale, echipa confirmată.
- [ ] `AFISEAZA_CIORNE=false`, HTTPS activ, backup pentru `content/`.
- [ ] Test pe telefon (iOS și Android), inclusiv instalarea ca aplicație și pagina de urgență offline.
