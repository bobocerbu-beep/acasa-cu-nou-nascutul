export const INSTRUMENTE = [
  { id: 'varsta', titlu: 'Vârsta copilului și vârsta corectată', descriere: 'Ziua de viață, săptămâni, luni și, la prematuri, vârsta corectată.' },
  { id: 'pierdere-ponderala', titlu: 'Pierderea ponderală procentuală', descriere: 'Procentul pierdut față de greutatea de la naștere, cu repere orientative.' },
  { id: 'jurnal', titlu: 'Jurnalul meselor, alăptării și scutecelor', descriere: 'Sân stâng/drept, biberon, scutece ude și scaune, cu reperul zilei de viață.' },
  { id: 'greutate', titlu: 'Jurnalul greutății și curbe OMS', descriere: 'Cântăririle pe curbele de creștere OMS, 0–13 săptămâni.' },
  { id: 'calendar', titlu: 'Calendarul consultațiilor și vaccinurilor', descriere: 'Datele orientative, calculate din data nașterii.' },
  { id: 'culori-scaun', titlu: 'Ghidul culorilor scaunului', descriere: 'Ce culori sunt normale și care necesită medic. Fără analiză de fotografii.' },
  { id: 'checklisturi', titlu: 'Checklisturi', descriere: 'Pregătirea locuinței, externarea și prima săptămână acasă.' },
] as const;

export type IdInstrument = (typeof INSTRUMENTE)[number]['id'];
