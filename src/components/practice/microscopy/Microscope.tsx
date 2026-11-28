import { at, Knob, type Point } from '../bench/Bench'
import type { MicroscopeSettings } from './MicroscopeViewport'

export function PasteurPipette({ point, liquid, squeeze }: { point: Point; liquid: number; squeeze: number }) {
  return <g transform={at(point)} className="bench-object">
    <g data-grab="pasteur"><title>Пипетка Пастера</title>
      <rect className="micro-touch-target" x="-31" y="-60" width="62" height="67" rx="9" fill="transparent" />
      <path d="M-7-61h14v33L2-3 0 0-2-3-7-28Z" fill="url(#bench-glass)" stroke="#c4eff3" strokeWidth="2" />
      {liquid > 0 && <path d={`M-4 ${-11-liquid*12}h8v${7+liquid*12}h-8Z`} fill="#81d3e7" opacity=".67" />}
      <path d="M-16-64h32v61h-32Z" fill="transparent" />
    </g>
    <g data-grab="rubber-bulb"><title>Сожмите грушу, потянув её вбок.</title>
      <ellipse className="micro-touch-target" cy="-83" rx="31" ry="24" fill="transparent" />
      <ellipse cy="-79" rx={16-squeeze*6} ry={16+squeeze*3} fill="#b97471" stroke="#ffe2d0" strokeWidth="2" />
    </g>
  </g>
}

export function WaterSample({ index, point }: { index: number; point: Point }) {
  return <g transform={at(point)}><title>Образец воды №{index + 1}</title>
    <path d="M-26 0h52l-6 55h-40Z" fill="url(#bench-glass)" stroke="#c4eff3" strokeWidth="2" />
    <path d="M-22 15h44l-5 36h-34Z" fill="#72abc0" opacity=".55" />
    <ellipse rx="26" ry="5" fill="#7299a9" stroke="#c4eff3" />
    <text y="41" textAnchor="middle" fill="#edfafa" fontSize="17">{index+1}</text>
  </g>
}

export function MicroscopeSlide({ point, amount, covered, shifted, bubbles }: {
  point: Point; amount: number; covered: boolean; shifted: boolean; bubbles: boolean
}) {
  return <g transform={at(point)} className="bench-object" data-grab="slide">
    <title>Предметное стекло</title>
    <rect className="micro-touch-target" x="-72" y="-31" width="144" height="62" rx="8" fill="transparent" />
    <rect x="-64" y="-22" width="128" height="44" rx="6" fill="url(#bench-glass)" stroke="#b8eff2" strokeWidth="2" />
    <path d="M-57-16H57m-111 33h111" stroke="#f2ffff" strokeOpacity=".45" />
    {amount > 0 && <ellipse cx="0" cy="1" rx={Math.min(52, 10 + amount * 11)} ry={Math.min(26, 5 + amount * 5)}
      fill="#8ad2e5" fillOpacity=".53" stroke="#beeaf0" />}
    {covered && <rect className="micro-removable-cover" data-grab="remove-cover" x={shifted ? -6 : -28} y="-15"
      width="56" height="30" rx="3" fill="#e2f9fb30" stroke="#d6fdff" pointerEvents="all"><title>Покровное стекло. Потяните в сторону, чтобы снять.</title></rect>}
    {covered && bubbles && <circle cx="5" cy="-4" r="6" fill="none" stroke="#eaffff" pointerEvents="none" />}
  </g>
}

export function CoverSlip({ point, angle }: { point: Point; angle: number }) {
  return <g transform={at(point)} className="bench-object">
    <g data-grab="cover"><title>Покровное стекло</title>
      <rect className="micro-touch-target" x="-42" y="-29" width="82" height="58" rx="8" fill="transparent" />
      <rect x="-33" y="-25" width="66" height="50" rx="5" fill="transparent" />
      <rect x="-29" y="-16" width="58" height="32" rx="3" fill="url(#bench-glass)" stroke="#d0f8fa" strokeWidth="2"
        transform={`rotate(${angle - 45})`} />
    </g>
    <g data-grab="cover-angle" className="bench-knob"><title>Потяните за уголок, чтобы наклонить стекло</title>
      <path d="M22-20h18v18Z" fill="#91dfd8" stroke="#cffcf7" /></g>
  </g>
}

export function ObjectiveRevolver({ objective }: { objective: number }) {
  return <g transform="translate(578 205)">
    <g data-grab="objective" className="bench-knob"><title>Поверните револьвер, чтобы сменить объектив</title>
      <rect x="-44" y="-18" width="88" height="34" rx="12" fill="#365b70" stroke="#a0c6d1" strokeWidth="2" />
      <g className="micro-revolver" style={{ transform: `rotate(${(1-objective)*23}deg)` }}>
        {[4,10,40].map((value, index) => <g key={value} transform={`translate(${(index-1)*26} 10) rotate(${(index-1)*19})`}>
          <path d="M-8 0H8v29H-8Z" fill="#7596a6" stroke="#ceecf1"/>
          <path d="M-7 22H7" stroke={['#d99a76','#dcc26a','#80bbcd'][index]} strokeWidth="4" />
        </g>)}
      </g>
      <text x="46" y="8" fill="#d8edf0" fontSize="13">{[4,10,40][objective]}×</text>
    </g>
  </g>
}

export function MechanicalStage({ light }: { light: boolean }) {
  return <g>
    <rect x="499" y="297" width="150" height="19" rx="5" fill="#406173" stroke="#a2c2ca" strokeWidth="2" />
    {light && <path d="m565 365-12-43h52l-13 43Z" fill="#f4dfa3" opacity=".28" />}
  </g>
}

export function StageClamps({ clamped, onToggle }: { clamped: boolean; onToggle: () => void }) {
  return <g role="button" tabIndex={0} className="bench-knob micro-clamps"
    aria-label={clamped ? 'Открыть зажимы' : 'Закрыть зажимы'} aria-pressed={clamped}
    onClick={onToggle} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onToggle() }
    }}>
    <title>{clamped ? 'Открыть зажимы' : 'Закрыть зажимы'}</title>
    <rect x="602" y="264" width="47" height="39" fill="transparent" />
    <path d={clamped ? 'M634 281l-27 12' : 'M634 281l11-5'} stroke="#e0bb83" strokeWidth="5" strokeLinecap="round" />
    <circle cx="634" cy="281" r="6" fill="#dbc398" stroke="#fff1cd" />
    <text x="629" y="260" textAnchor="middle" fill="#dceff1" fontSize="12" pointerEvents="none">Зажимы</text>
  </g>
}

export function Microscope({ settings, illuminated, onLighting, onEyepiece, onSetting }: {
  settings: MicroscopeSettings; illuminated: boolean
  onLighting: () => void; onEyepiece: () => void
  onSetting: (key: keyof MicroscopeSettings, value: number) => void
}) {
  return <g>
    <path d="M624 365q82-55 38-175-13-35-80-49l-20 37q79 12 58 112l-35 76Z" fill="#586f80" stroke="#b8d7df" strokeWidth="3" />
    <path d="M528 364h127l32 27q3 9-7 9H515q-10 0-7-9Z" fill="#2d495a" stroke="#9fbfcb" strokeWidth="2" />
    <path d="M548 114l48 21-23 54-47-20Z" fill="#5a7c8d" stroke="#b8d7df" strokeWidth="2" />
    <g className="bench-knob" role="button" tabIndex={0} aria-label="Посмотреть в окуляр" onClick={onEyepiece}
      onKeyDown={event => { if (event.key === 'Enter') onEyepiece() }}>
      <path d="m538 100 51 22-8 18-51-22Z" fill="#163141" stroke="#b4d3dd" strokeWidth="2" />
      <text x="505" y="95" fill="#c4e1e7" fontSize="13">Окуляр 10×</text>
    </g>
    <ObjectiveRevolver objective={settings.objective} />
    <MechanicalStage light={illuminated} />
    <Knob id="coarse" label="Грубая фокусировка" at={{x:667,y:262}} value={settings.coarse} onChange={value=>onSetting('coarse',value)} />
    <Knob id="fine" label="Точная фокусировка" at={{x:712,y:280}} value={settings.fine} onChange={value=>onSetting('fine',value)} />
    <Knob id="stage-x" label="Перемещение столика по горизонтали" at={{x:677,y:320}} value={settings.x} min={45} max={555} onChange={value=>onSetting('x',value)} />
    <Knob id="stage-y" label="Перемещение столика по вертикали" at={{x:722,y:328}} value={settings.y} min={45} max={555} onChange={value=>onSetting('y',value)} />
    <Knob id="light" label="Яркость лампы" at={{x:609,y:381}} value={settings.light} onChange={value=>onSetting('light',value)} />
    <g className="bench-knob" role="button" tabIndex={0} aria-label={illuminated ? 'Выключить лампу' : 'Включить лампу'} aria-pressed={illuminated}
      onClick={onLighting} onKeyDown={event => { if (event.key === 'Enter') onLighting() }}>
      <rect x="547" y="369" width="33" height="22" rx="5" fill={illuminated ? '#edd998' : '#1c3748'} stroke="#b9d1d7" />
      <path d="M564 374v12" stroke={illuminated ? '#3d442f' : '#a3d6de'} strokeWidth="2" />
    </g>
  </g>
}

