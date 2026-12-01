import type { Metadata } from 'next';
import { site } from '@/config/site';
import { ETICHETE_STATUS, STATUSURI } from '@/lib/continut-parser';

export const metadata: Metadata = { title: 'Despre, autori și evaluare medicală' };

export default function Despre() {
  const echipa = site.echipa.filter((p) => p.confirmat);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight">Despre platformă</h1>
      <div className="prose-medical mt-5 text-[17px]">
        <p>
          <strong>{site.nume}</strong> oferă părinților informații medicale despre îngrijirea nou-născutului acasă, în primele 28 de
          zile și până la vârsta de 3 luni. Platforma este gratuită, nu necesită cont și nu conține reclame.
          {site.institutie.nume && ` Este realizată de ${site.institutie.nume}.`}
        </p>
        <h3>Surse</h3>
        <p>
          Conținutul se bazează pe ghidurile Organizației Mondiale a Sănătății, ale Academiei Americane de Pediatrie, NICE, CDC,
          UNICEF, ESPGHAN, Academy of Breastfeeding Medicine, European Resuscitation Council, pe reglementările Ministerului Sănătății
          și ale Institutului Național de Sănătate Publică și pe ghidurile naționale de neonatologie. Acolo unde recomandările diferă,
          articolele o spun explicit.
        </p>
        <h3>Procesul editorial</h3>
        <ol>
          {STATUSURI.map((s) => (
            <li key={s}><strong>{ETICHETE_STATUS[s]}</strong>{
              { ciorna: ': textul este redactat și nu este folosit pentru decizii medicale.',
                'in-evaluare': ': un medic verifică acuratețea, referințele și limbajul.',
                aprobat: ': medicul a aprobat materialul, cu nume și dată.',
                publicat: ': materialul este vizibil public, cu evaluatorul și data revizuirii.',
                arhivat: ': materialul nu mai este afișat.' }[s]
            }</li>
          ))}
        </ol>
        <p>Niciun articol nu poate fi publicat fără aprobarea unui medic autorizat. Fiecare articol are o dată de revizuire.</p>
        <h3>Echipa medicală</h3>
        {echipa.length ? (
          <ul>{echipa.map((p) => <li key={p.nume}><strong>{p.nume}</strong>, {p.titlu} ({p.rol})</li>)}</ul>
        ) : (
          <p>Numele autorilor și ale evaluatorilor vor fi afișate după confirmarea identității și aprobarea materialelor.</p>
        )}
        <h3>Limitări</h3>
        <p>
          Informațiile au rol educațional și nu înlocuiesc consultul medical. Instrumentele interactive nu pun diagnostice, nu
          calculează doze și nu recomandă tratamente. Recomandările primite de la medicul copilului au întotdeauna prioritate.
        </p>
        {site.institutie.email && <p>Contact: {site.institutie.email}</p>}
      </div>
    </div>
  );
}
