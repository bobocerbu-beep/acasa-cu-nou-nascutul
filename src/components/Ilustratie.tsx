/** Ilustrație liniară discretă: nou-născut înfășat, dormind pe spate, privit de sus. */
export function IlustratieNouNascut({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 320" className={className} role="img" aria-label="Nou-născut dormind pe spate, într-un pătuț gol">
      <defs>
        <linearGradient id="saltea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-crem)" />
          <stop offset="1" stopColor="var(--color-crem-inchis)" />
        </linearGradient>
        <linearGradient id="paturica" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-salvie-deschis)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--color-salvie) 35%, var(--color-salvie-deschis))" />
        </linearGradient>
      </defs>
      {/* saltea fermă, plată */}
      <rect x="38" y="34" width="344" height="252" rx="26" fill="url(#saltea)" />
      <rect x="38" y="34" width="344" height="252" rx="26" fill="none" stroke="var(--color-linie)" strokeWidth="2" />
      {/* umbra copilului */}
      <ellipse cx="214" cy="176" rx="118" ry="70" fill="var(--color-antracit)" opacity="0.05" />
      {/* corp înfășat */}
      <path d="M150 140c0-30 28-48 62-48h34c38 0 70 26 70 74s-32 74-70 74h-34c-34 0-62-18-62-48z" fill="url(#paturica)" stroke="var(--color-salvie)" strokeWidth="2" />
      <path d="M188 104c18 20 18 104 0 124" fill="none" stroke="var(--color-salvie)" strokeWidth="1.6" opacity="0.7" />
      <path d="M230 98c26 30 26 106 0 136" fill="none" stroke="var(--color-salvie)" strokeWidth="1.2" opacity="0.45" />
      {/* cap */}
      <circle cx="128" cy="166" r="44" fill="#f4dfcf" stroke="#d9bba5" strokeWidth="2" />
      <path d="M100 140c10-16 34-22 52-12" fill="none" stroke="#c9a48a" strokeWidth="2" strokeLinecap="round" />
      {/* ochi închiși, gură */}
      <path d="M112 160q6 5 12 0M112 178q6 5 12 0" fill="none" stroke="#8c6a55" strokeWidth="2" strokeLinecap="round" />
      <path d="M100 168q-3 0-4 0" fill="none" stroke="#c9a48a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="142" cy="152" r="5" fill="#eec3ae" opacity="0.7" />
      <circle cx="142" cy="184" r="5" fill="#eec3ae" opacity="0.7" />
      {/* respirație: arc discret */}
      <path d="M70 120a64 64 0 0 0 0 92" fill="none" stroke="var(--color-salvie)" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M54 106a84 84 0 0 0 0 120" fill="none" stroke="var(--color-salvie)" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
