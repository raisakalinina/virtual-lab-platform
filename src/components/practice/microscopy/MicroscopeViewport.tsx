import { useEffect, useRef, useState } from 'react'
import { clamp } from '../bench/Bench'
import { location, type Environment, type Organism } from './MicroorganismEngine'

export function Paramecium({ time }: { time: number }) {
  return <>
    <ellipse rx="28" ry="11" fill="url(#micro-clear)" stroke="#4d716e" strokeWidth="1.2" />
    {Array.from({ length: 27 }, (_, i) => {
      const a = i / 27 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a)
      return <path key={i} d={`M${28*x} ${11*y}l${x*2.4 + Math.sin(time*12+i)*1.5} ${y*3}`}
        stroke="#537f77" strokeWidth=".7" />
    })}
    <ellipse cx="-4" rx="8" ry="4" fill="#6c8e85" opacity=".66" />
    <circle cx="-17" cy="-1" r="3.4" fill="#daeae0" stroke="#668d7c" />
    <circle cx="15" cy="2" r="4" fill="#daeae0" stroke="#668d7c" />
    <path d="M-5 8q12-7 21-5" stroke="#6b897c" fill="none" strokeWidth=".8"/>
  </>
}

export function Euglena({ time }: { time: number }) {
  return <>
    <path d="M-22 0Q-4-13 17-5Q27 1 15 6-6 12-22 0Z" fill="url(#micro-green)" stroke="#4b744c" strokeWidth="1" />
    {[-12, -5, 3, 10].map((x, i) => <ellipse key={x} cx={x} cy={i % 2 ? 2 : -2} rx="4" ry="2.2" fill="#558f63" />)}
    <circle cx="15" cy="-2" r="2.5" fill="#b52f31" />
    <path d={`M19-2q9 ${Math.sin(time*14)*9-4} 15 0t10 ${Math.cos(time*11)*4}`} fill="none" stroke="#698d69" strokeWidth=".9" />
  </>
}

export function Amoeba({ time, seed }: { time: number; seed: number }) {
  const vertices = Array.from({ length: 13 }, (_, i) => {
    const angle = 2 * Math.PI * i / 13
    const r = 17 + 4 * Math.sin(i * 2 + time * 1.4 + seed) + 3 * Math.cos(angle * 3 - time * .9)
    return { x: Math.cos(angle) * r * 1.2, y: Math.sin(angle) * r }
  })
  const first = vertices[0]
  const outline = `M${first.x} ${first.y} ` + vertices.map((p, i) => {
    const next = vertices[(i + 1) % vertices.length]
    return `Q${p.x} ${p.y} ${(p.x + next.x)/2} ${(p.y + next.y)/2}`
  }).join(' ') + 'Z'
  return <>
    <path d={outline} fill="url(#micro-clear)" stroke="#8d8870" strokeWidth="1.1" />
    <ellipse rx="5" ry="4" fill="#9e9b80" opacity=".8" />
    <circle cx="-8" cy="5" r="4.5" fill="#e5ebde" stroke="#8f9786" />
    <circle cx="9" cy="-6" r="2.7" fill="#c7c4a8" />
  </>
}

export type MicroscopeSettings = { objective: number; coarse: number; fine: number; light: number; x: number; y: number }

export function MicroscopeViewport({ sample, settings, amount, bubbles, shifted, selectedId, onPick, svgRef }: {
  sample: Environment; settings: MicroscopeSettings; amount: number; bubbles: boolean; shifted: boolean
  selectedId?: string
  onPick: (o: Organism) => void; svgRef: React.RefObject<SVGSVGElement>
}) {
  const [time, setTime] = useState(0)
  const clock = useRef(0)
  useEffect(() => {
    let frame = 0, previous = performance.now()
    function animate(now: number) {
      if (now - previous > 30) {
        clock.current += Math.min(.08, (now - previous) / 1000)
        setTime(clock.current)
        previous = now
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  const magnification = [1, 2.5, 10][settings.objective]
  const focusTarget = 44 + settings.objective * 3 + (bubbles ? 1.8 : 0)
  const error = Math.abs(settings.coarse + (settings.fine - 50) * .16 - focusTarget)
  const blur = Math.min(10, error * (.12 + settings.objective * .12))
  const exposure = (settings.light - 55) / 55
  const viewScale = .68 * magnification
  const drift = amount > 2.4 ? Math.sin(time * 2) * 15 : 0
  const stage = `translate(200 200) scale(${viewScale}) translate(${-settings.x + drift} ${-settings.y})`
  const fieldRadius = amount < .9 ? 65 + amount * 77 : 191
  return <svg className="micro-viewport" ref={svgRef} viewBox="0 0 400 400" role="group" aria-label="Круглое поле зрения микроскопа">
    <defs>
      <clipPath id="micro-field"><circle cx="200" cy="200" r={fieldRadius} /></clipPath>
      <clipPath id="micro-eyepiece"><circle cx="200" cy="200" r="191" /></clipPath>
      <radialGradient id="micro-field-light"><stop stopColor="#edf4d9" /><stop offset=".8" stopColor="#d9e6cc" /><stop offset="1" stopColor="#91a894" /></radialGradient>
      <radialGradient id="micro-clear"><stop stopColor="#cfdbc2" stopOpacity=".83" /><stop offset=".72" stopColor="#a2b7a5" stopOpacity=".64" /><stop offset="1" stopColor="#708d7f" stopOpacity=".7" /></radialGradient>
      <linearGradient id="micro-green"><stop stopColor="#abc384" /><stop offset=".65" stopColor="#7ba56a" /><stop offset="1" stopColor="#5f885b" /></linearGradient>
      <filter id="micro-focus"><feGaussianBlur stdDeviation={blur} /></filter>
    </defs>
    <circle cx="200" cy="200" r="199" fill="#0a1720" />
    <circle cx="200" cy="200" r={fieldRadius} fill="url(#micro-field-light)" />
    <g clipPath="url(#micro-field)" filter="url(#micro-focus)">
      <g transform={stage}>
        {sample.debris.map((d, i) => i % 7 === 0
          ? <path key={i} d={`M${d.x} ${d.y}q13-9 27 3m-13-3 2-8`} fill="none" stroke="#648a69" strokeOpacity=".5" strokeWidth="2" />
          : <circle key={i} cx={d.x} cy={d.y} r={d.size} fill="#7a9175" opacity=".27" />)}
        {sample.organisms.map(o => {
          const p = location(o, time)
          return <g key={o.id} transform={`translate(${p.x} ${p.y}) rotate(${p.heading}) scale(${o.size})`}
            className="micro-organism" role="button" tabIndex={0} aria-label="Исследовать объект" aria-pressed={selectedId === o.id} data-organism={o.id}
            onClick={() => onPick(o)} onKeyDown={event => { if (event.key === 'Enter') onPick(o) }}>
            <ellipse rx="30" ry="19" fill="transparent" />
            {o.species === 'paramecium' ? <Paramecium time={time} />
              : o.species === 'euglena' ? <Euglena time={time} /> : <Amoeba time={time} seed={o.seed} />}
          </g>
        })}
      </g>
    </g>
    <g clipPath="url(#micro-eyepiece)" pointerEvents="none">
      {bubbles && <g fill="#e8f3dc55" stroke="#6c8a7d" strokeWidth="4"><circle cx="128" cy="149" r="35" /><circle cx="317" cy="279" r="24" /></g>}
      {shifted && <path d="M-10 62 106 0-7 390Z" fill="#788675" opacity=".41" />}
      <circle cx="200" cy="200" r="193" fill={exposure > 0 ? '#fff9dc' : '#0b1422'} opacity={clamp(Math.abs(exposure) * .93, 0, .95)} />
    </g>
    <circle cx="200" cy="200" r="191" fill="none" stroke="#587b81" pointerEvents="none"/>
  </svg>
}

