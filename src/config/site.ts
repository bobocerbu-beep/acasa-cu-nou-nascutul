/**
 * Configurarea instituției și a informațiilor locale.
 * Modificați acest fișier (sau variabilele de mediu NEXT_PUBLIC_*) pentru a adapta platforma.
 * Persoanele apar ca autori/evaluatori NUMAI după confirmarea identității și cu acordul lor.
 */

export interface PersoanaMedicala {
  nume: string;
  titlu: string; // de ex. „Medic primar neonatologie”
  rol: 'autor' | 'evaluator' | 'coordonator';
  confirmat: boolean; // devine true numai după confirmarea identității și a acordului
}

export const site = {
  nume: 'Acasă cu nou-născutul',
  descriere:
    'Informații medicale bazate pe dovezi despre îngrijirea nou-născutului acasă, pentru părinți, în primele 28 de zile și până la 3 luni.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  limba: 'ro',

  institutie: {
    nume: process.env.NEXT_PUBLIC_INSTITUTIE ?? '',
    // Calea către siglă, în public/ (de ex. „/sigla.svg”). Lăsați gol pentru a nu afișa.
    sigla: process.env.NEXT_PUBLIC_SIGLA ?? '',
    adresa: '',
    telefon: '',
    email: '',
    web: '',
  },

  contacte: {
    urgenta: '112',
    // Numere locale opționale; apar pe pagina de semne de alarmă doar dacă sunt completate.
    maternitate: '',
    urgentaPediatrica: '',
    consultantLactatie: '',
  },

  /** Persoane medicale. Lista se completează după confirmare. */
  echipa: [] as PersoanaMedicala[],

  /**
   * În modul previzualizare sunt afișate și articolele nepublicate, cu un banner vizibil
   * „Ciornă – neevaluat medical”. În producție setați AFISEAZA_CIORNE=false.
   */
  afiseazaCiorne: (process.env.AFISEAZA_CIORNE ?? 'true') === 'true',

  /** Banner „material neevaluat medical” pe articolele nepublicate. Implicit dezactivat. */
  afiseazaBannerStatus: process.env.AFISEAZA_BANNER_STATUS === 'true',
} as const;

export type Site = typeof site;
