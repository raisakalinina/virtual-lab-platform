import type { distillationSlots } from '../../data/labPractices'

export type SlotId = typeof distillationSlots[number]['id']

export function DistillationScene({ installed, water, phase }: { installed: Partial<Record<SlotId, string>>; water: boolean; phase: number }) {
  return <svg className="trainer-diagram" viewBox="0 0 680 350" role="img" aria-label="Схема перегонной установки">
    <defs><linearGradient id="trainer-glass"><stop stopColor="#a9e8ed" stopOpacity=".22" /><stop offset="1" stopColor="#75b8c1" stopOpacity=".06" /></linearGradient></defs>
    <path d="M35 315h610" stroke="#668d98" strokeWidth="3" />
    <path d="M100 304V76m-31 227h62m16-164h64m230 165V93m-25 211h50m-25-141h-49" className="practice-stand" />
    <rect x="149" y="282" width="113" height="22" rx="5" fill="#4c6b7a" stroke="#8cabb6" />
    {phase >= 0 && phase < 5 && <path className="trainer-heat" d="M165 279h81" />}
    <g className="trainer-apparatus" data-installed={!!installed.flask}>
      <path d="M193 70h24v49l65 30-5 12-60-25v35c40 12 65 53 43 88-24 40-88 31-107-4-20-38 9-73 40-84Z" />
      {installed.flask && <path d="M153 229Q205 222 261 229c0 59-108 60-108 0Z" fill="#55cbbb" stroke="none" />}
      {phase >= 1 && phase < 5 && <g className="trainer-bubbles" fill="#dcfffb" stroke="none"><circle cx="184" cy="241" r="4" /><circle cx="210" cy="250" r="6" /><circle cx="229" cy="239" r="3" /></g>}
    </g>
    <g className="trainer-apparatus" data-installed={!!installed.condenser}>
      <path d="m278 148 261 93-5 14-261-94Z" />
      <path d="m305 143 199 70-13 36-198-70Z" fill={water ? '#42add06b' : undefined} />
      <path d="m322 147 6-18 11 4-7 19m133 70-7 19 11 4 8-19" fill="none" />
    </g>
    <g className="trainer-apparatus" data-installed={!!installed.thermometer}>
      <path d="M202 31h6v96h-6z" fill="#e8f4f2" /><path d="M205 60v72" stroke="#ed9a72" /><circle cx="205" cy="133" r="5" fill="#ed9a72" />
    </g>
    <g className="trainer-apparatus" data-installed={!!installed.receiver}>
      <path d="M527 258h26m-23 0v17l-17 25q-3 8 7 8h41q10 0 7-8l-18-25v-17" />
      {phase >= 4 && <path d="M518 297h45l4 6h-52Z" fill="#7ce3e5" stroke="none" />}
    </g>
    {installed.lower && <path className={water ? 'trainer-water' : 'trainer-hose'} d="M624 295Q510 316 463 244" />}
    {installed.upper && <path className={water ? 'trainer-water' : 'trainer-hose'} d="M333 130Q368 25 623 91" />}
    {water && <path className="trainer-water" d="M463 243 474 228 332 177 333 132" />}
    {phase >= 1 && phase < 5 && <path className="trainer-vapor" d={phase < 2 ? 'M205 221v-88l74 27' : 'M205 221v-88l74 27 197 69'} />}
    {phase >= 3 && <path className={phase === 5 ? 'trainer-condensate finished' : 'trainer-condensate'} d="M453 221l85 29v39" />}
  </svg>
}

