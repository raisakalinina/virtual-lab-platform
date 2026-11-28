import { useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { WorkbenchViewport } from './WorkbenchViewport'

export type Point = { x: number; y: number }
export type BenchGesture = { id: string; start: Point; point: Point; moved: boolean; startedAt: number }

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
export const at = (p: Point) => `translate(${p.x} ${p.y})`

export function Bench({ label, children, onStart, onMove, onEnd, onCancel, captureTouch = false }: {
  label: string; captureTouch?: boolean; children: (gesture?: BenchGesture) => ReactNode
  onStart?: (gesture: BenchGesture) => void; onMove?: (gesture: BenchGesture) => void
  onEnd: (gesture: BenchGesture) => void; onCancel?: () => void
}) {
  const active = useRef<{ pointer: number; gesture: BenchGesture }>()
  const [gesture, setGesture] = useState<BenchGesture>()

  function locate(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM()
    return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  }

  function begin(event: PointerEvent<SVGSVGElement>) {
    if (active.current || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    const id = (event.target as Element).closest('[data-grab]')?.getAttribute('data-grab')
    const point = locate(event)
    if (!id || !point) return
    const next = { id, start: point, point, moved: false, startedAt: performance.now() }
    event.currentTarget.setPointerCapture(event.pointerId)
    active.current = { pointer: event.pointerId, gesture: next }
    setGesture(next)
    onStart?.(next)
  }

  function update(event: PointerEvent<SVGSVGElement>) {
    const session = active.current
    const point = locate(event)
    if (!session || session.pointer !== event.pointerId || !point) return
    const next = { ...session.gesture, point, moved: session.gesture.moved || distance(point, session.gesture.start) > 4 }
    session.gesture = next
    setGesture(next)
    onMove?.(next)
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    const session = active.current
    if (!session || session.pointer !== event.pointerId) return
    active.current = undefined
    setGesture(undefined)
    const point = locate(event) ?? session.gesture.point
    if (event.type === 'pointerup') {
      onEnd({ ...session.gesture, point, moved: session.gesture.moved || distance(point, session.gesture.start) > 4 })
    } else onCancel?.()
  }

  return <WorkbenchViewport captureTouch={captureTouch}><svg className="lab-gesture-bench" viewBox="0 0 760 465" aria-label={label}
    onPointerDown={begin} onPointerMove={update} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
    <defs>
      <linearGradient id="bench-glass"><stop stopColor="#b4edf6" stopOpacity=".33" /><stop offset=".44" stopColor="#9ad0df" stopOpacity=".05" /><stop offset="1" stopColor="#9de1ec" stopOpacity=".35" /></linearGradient>
    </defs>
    <path d="M16 400h728m-728 48h728" stroke="#91b7c7" strokeOpacity=".28" strokeWidth="2"/>
    {children(gesture)}
  </svg></WorkbenchViewport>
}

export function Knob({ id, label, at: point, value, min = 0, max = 100, onChange }: {
  id: string; label: string; at: Point; value: number; min?: number; max?: number; onChange: (value: number) => void
}) {
  return <g transform={at(point)} data-grab={id} className="bench-knob" role="slider" tabIndex={0}
    aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(value)}
    onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      if (event.key === 'Home' || event.key === 'End') onChange(event.key === 'Home' ? min : max)
      else onChange(clamp(value + (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1) * (max - min) / 20, min, max))
    }}>
    <title>{label}</title>
    <circle r="22" fill="#122a3a" stroke="#84aebe" strokeWidth="2" />
    <circle r="16" fill="#2f5264" stroke="#628796" />
    <path d="M0-16v9" stroke="#a9f0df" strokeWidth="3" strokeLinecap="round"
      transform={`rotate(${-135 + (value - min) / (max - min) * 270})`} />
  </g>
}

