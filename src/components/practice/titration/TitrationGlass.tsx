import { at, clamp, type Point } from '../bench/Bench'
import { acidity, capacity, flowRate, pipetteMark, tint, type TitrationState } from './TitrationEngine'

const glass = '#c9f2f2'

export function BuretteScale({ level, zoom = false }: { level: number; zoom?: boolean }) {
  const height = zoom ? 320 : 220
  const marks = zoom ? 500 : 50
  const step = capacity / marks
  const reading = capacity - level
  const first = zoom ? Math.max(0, Math.min(45, Math.floor(reading) - 2)) : 0
  const range = zoom ? 5 : capacity
  const top = (reading - first) / range * height
  return <g>
    <rect x="-13" width="26" height={height} rx="5" fill="url(#bench-glass)" stroke={glass} strokeWidth="2" />
    {level > 0 && top <= height && <path d={`M-11 ${Math.max(1, top)}q11 4 22 0V${height - 3}h-22Z`} fill="#6de4e5" opacity=".61" />}
    {Array.from({ length: Math.round(range / step) + 1 }, (_, i) => {
      const value = first + i * step
      const y = i * step / range * height
      const major = zoom ? i % 10 === 0 : i % 5 === 0
      return <g key={i}><path d={`M12 ${y}h${major ? 12 : 6}`} stroke={glass} strokeOpacity={major ? 1 : .54} />
        {major && <text x="28" y={y + 4} fill={glass} fontSize="11">{value.toFixed(0)}</text>}</g>
    })}
    {level > 0 && top >= 0 && top <= height && <path d={`M-11 ${top}q11 4 22 0`} fill="none" stroke="#eaffff" />}
  </g>
}

export function Burette({ point, level, air }: { point: Point; level: number; air: number }) {
  return <g transform={at(point)} data-grab="burette" className="bench-object">
    <title>Бюретка</title><rect x="-20" y="-11" width="64" height="255" fill="transparent" />
    <BuretteScale level={level} />
    <path d="M-5 221v23l5 19 5-19v-23" fill={air > .01 ? 'url(#bench-glass)' : '#66cbd3'} stroke={glass} strokeWidth="2" />
    {air > .01 && level > 0 && <circle cy="236" r="3" fill="none" stroke="#fff" />}
  </g>
}

export function BuretteStopcock({ point, valve, onValve }: { point: Point; valve: number; onValve: (next: number) => void }) {
  return <g transform={at(point)} data-grab="valve" className="bench-knob" role="slider" tabIndex={0}
    aria-label="Открытие крана бюретки" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(valve)}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home') {
        event.preventDefault()
        onValve(event.key === 'Home' ? 0 : clamp(valve + (event.key === 'ArrowRight' ? 5 : -5), 0, 100))
      }
    }}>
    <title>Поверните кран. Стрелки регулируют скорость, Home закрывает кран.</title>
    <circle r="24" fill="transparent" />
    <path d="M-19 0h38" stroke="#d7ab69" strokeWidth="8" strokeLinecap="round" transform={`rotate(${valve * .9})`} />
    <circle r="5" fill="#fff3c8" />
  </g>
}

export function VolumetricPipette({ point, fitted, volume }: { point: Point; fitted: boolean; volume: number }) {
  return <g transform={at(point)} className="bench-object">
    <g data-grab="pipette"><title>Пипетка Мора</title><path d="M-13-104h26v108h-26Z" fill="transparent"/>
      <path d="M-4-102h8v29Q19-62 10-40L4-32v21L0 0l-4-11v-21l-6-8q-9-22 6-33Z" fill="url(#bench-glass)" stroke={glass} strokeWidth="2" />
      <ellipse cy="-53" rx="9" ry={Math.min(15, volume / 2.4)} fill="#87d7e9" opacity={volume ? .8 : 0} />
      <path d="M-6-81H6" stroke="#edb993" strokeWidth="2"/></g>
    {fitted && <PipetteFiller point={{ x: 0, y: -112 }} />}
  </g>
}

export function PipetteFiller({ point }: { point: Point }) {
  return <g transform={at(point)} data-grab="bulb" className="bench-object">
    <title>Груша для пипетки</title><ellipse rx="16" ry="19" fill="#ba786f" stroke="#ffe1ce" strokeWidth="2" />
    <path d="M-5 17h10v10h-10Z" fill="#8b574f" />
  </g>
}

export function PipetteMeniscus({ volume }: { volume: number }) {
  const y = 48 - (volume - pipetteMark) * 7
  return <svg viewBox="0 0 120 104" className="pipette-meniscus" aria-label="Увеличенная метка пипетки">
    <rect x="38" y="5" width="25" height="91" rx="7" fill="#274a5c" stroke={glass} />
    <path d={`M39 ${clamp(y, 7, 94)}q12 8 23 0v${Math.max(0, 91 - clamp(y, 7, 94))}H39Z`} fill="#6ccedc"/>
    <path d="M27 52h49" stroke="#f8c389" strokeWidth="2" />
    <text x="75" y="55" fill={glass} fontSize="10">25 мл</text>
  </svg>
}

const flaskOutline = 'M-12 0h24v31l37 59q4 10-7 10h-84q-11 0-7-10l37-59Z'

export function ErlenmeyerFlask({ point, state, swirling }: { point: Point; state: TitrationState; swirling: number }) {
  const total = state.acidVolume + state.baseInFlask
  return <g transform={at(point)} data-grab="flask" className="bench-object">
    <title>Колба Эрленмейера</title>
    <defs><clipPath id="titration-flask"><path d={flaskOutline} /></clipPath></defs>
    <path d={flaskOutline} fill="url(#bench-glass)" stroke={glass} strokeWidth="2" />
    {total > 0 && <g clipPath="url(#titration-flask)">
      <path className="titration-liquid" d={`M-51 ${93 - total * .68}q51 ${swirling} 102 0v80h-102Z`}
        fill="#a4e4ed" opacity=".4" />
      <path className="titration-liquid" d={`M-51 ${93 - total * .68}q51 ${swirling} 102 0v80h-102Z`}
        fill="#f776b6" opacity={tint(state) * .83} />
      {state.indicator > 0 && <ellipse className="titration-cloud" cx={swirling * .7} cy={98 - total * .68}
        rx={8 + 18 * state.mixing} ry={7 + 5 * state.mixing} fill="#ff8fc7"
        opacity={state.cloud * (acidity(state) < 8.2 ? .62 : .82)} />}
    </g>}
  </g>
}

export function DropletAnimation({ state, x, y }: { state: TitrationState; x: number; y: number }) {
  const rate = flowRate(state.valve)
  if (!rate || !state.level || state.tipAir > .01) return null
  return <g transform={at({ x, y })} pointerEvents="none">
    {state.valve > 68 ? <path d="M0 0v48" stroke="#9aebf3" strokeWidth="3" opacity=".69" />
      : state.drops > 0 && <circle key={state.drops} className="titration-drop" r="2.6" fill="#9de7ed" />}
  </g>
}

export function Bottle({ id, point, label, color, tilted }: {
  id: string; point: Point; label: string; color: string; tilted?: boolean
}) {
  return <g transform={at(point)} data-grab={id} className="bench-object">
    <title>{label}</title><g transform={tilted ? 'rotate(-44 -10 -52)' : undefined}>
      <path d="M-11-61h22v13q16 6 16 20v23q0 5-6 5h-42q-6 0-6-5v-23q0-14 16-20Z" fill="url(#bench-glass)" stroke={glass} strokeWidth="2" />
      <rect x="-23" y="-24" width="46" height="20" rx="5" fill={color} opacity=".5" />
      <rect x="-14" y="-66" width="28" height="10" rx="3" fill="#466f80" stroke="#a9c7ce" />
      <text y="-13" textAnchor="middle" fill="#effbff" fontSize="10">{label}</text>
    </g>
  </g>
}

export function IndicatorDropper({ point }: { point: Point }) {
  return <g transform={at(point)} data-grab="indicator" className="bench-object">
    <title>Фенолфталеин</title>
    <path d="M-9-51H9l4 8v39q0 4-5 4h-16q-5 0-5-4v-39Z" fill="#63829d" stroke={glass} />
    <path d="M-5-51v-8q5-13 10 0v8" fill="#bfa3c2" stroke={glass} />
    <text y="-19" textAnchor="middle" fill="#fff" fontSize="9">ФФ</text>
  </g>
}

