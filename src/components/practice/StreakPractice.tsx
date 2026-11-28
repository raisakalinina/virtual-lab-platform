import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { TrainerOptions } from './TrainerControls'
import { MobileGuide } from './bench/MobileGuide'
import { usePracticeNotice } from './PracticeNotice'
import { EquipmentNotes, ExperimentJournal } from './EquipmentNote'
import { streakEquipmentInfo, streakJournal } from '../../data/practiceEquipmentInfo'
import { AgarCanvas, InoculationLoop, PetriDish } from './StreakDish'
import { Incubator } from './StreakChamber'
import { StreakBenchEquipment, tubeNote } from './StreakBenchEquipment'
import { appendStrokePoint, center, chamber, createSyntheticColonies, distance, duration, lidRest, loopRest, onAgar,
  type Phase, type Point, type Spot, type Stroke, type Tool } from './streakModel'

import { WorkbenchViewport } from './bench/WorkbenchViewport'

type Gesture = { pointer: number; tool: Tool; start: Point; point: Point; moved: boolean; contact: boolean; offset?: Point }

const loopDockRadius = 60
const loopDepartureRadius = 80
const loopStandCenter = { x: loopRest.x + 18, y: loopRest.y + 5 }

export function StreakPractice({ onComplete }: { onComplete: () => void }) {
  const [lid, setLid] = useState(true)
  const notify = usePracticeNotice()
  const [door, setDoor] = useState(false)
  const [phase, setPhase] = useState<Phase>('bench')
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [benchJournal, setBenchJournal] = useState<string[]>([])
  const [draft, setDraft] = useState<Stroke[]>([])
  const [drag, setDrag] = useState<{ tool: Tool; point: Point }>()
  const [loopSelected, setLoopSelected] = useState(false)
  const [loopPosition, setLoopPosition] = useState<Point>()
  const [tubeOpen, setTubeOpen] = useState(false)
  const [rimSeen, setRimSeen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [spots, setSpots] = useState<Spot[]>([])
  const [feedback, setFeedback] = useState('')
  const table = useRef<SVGSVGElement>(null)
  const gesture = useRef<Gesture>()
  const loopAwayFromStand = useRef(false)
  const ink = useRef<Stroke[]>([])
  const started = useRef(0)
  const growthTarget = useRef<Spot[]>([])
  const inspecting = phase === 'inspect'
  const atChamber = phase === 'inside' || phase === 'running' || phase === 'ready'
  const journalLength = { bench: 0, inside: 1, running: 2, ready: 3, inspect: 4 }[phase]

  const putLoopDown = useCallback(() => {
    const session = gesture.current
    if (session && session.tool !== 'loop') return
    if (session) {
      gesture.current = undefined
      ink.current = []
      setDraft([])
      setDrag(undefined)
      if (table.current?.hasPointerCapture(session.pointer)) table.current.releasePointerCapture(session.pointer)
    }
    loopAwayFromStand.current = false
    setLoopSelected(false)
    setLoopPosition(undefined)
    setFeedback('Петля на подставке. Её можно снова взять.')
  }, [])

  useEffect(() => {
    if (!loopSelected || phase !== 'bench') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) putLoopDown()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [loopSelected, phase, putLoopDown])

  useEffect(() => {
    if (phase !== 'running') return
    const timer = window.setInterval(() => {
      const fraction = Math.min((performance.now() - started.current) / duration, 1)
      setProgress(Math.floor(fraction * 100))
      setSpots(growthTarget.current.map(spot => ({ ...spot, radius: spot.radius * fraction })))
      if (fraction < 1) return
      window.clearInterval(timer)
      setPhase('ready')
      setFeedback('Выдержка завершена. Откройте дверцу и перетащите чашку на стол.')
    }, 100)
    return () => window.clearInterval(timer)
  }, [phase])

  function logBenchStep(message: string) {
    setBenchJournal(current => current.includes(message) ? current : [...current, message])
  }

  function coordinates(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM()
    return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  }

  function begin(event: PointerEvent<SVGSVGElement>) {
    const element = event.target as Element
    if (gesture.current || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || element.closest('.optical-door')) return
    const point = coordinates(event)
    if (!point) return
    const object = element.closest('[data-object]')?.getAttribute('data-object') as Tool | undefined
    if (object === 'loop' && phase === 'bench') {
      setLoopSelected(true)
      logBenchStep('Петля взята с подставки.')
      if (event.pointerType === 'touch') {
        event.preventDefault()
        const origin = loopPosition ?? loopRest
        const offset = { x: point.x - origin.x, y: point.y - origin.y }
        setLoopPosition(origin)
        gesture.current = { pointer: event.pointerId, tool: 'loop', start: point, point, moved: false, contact: false, offset }
        ink.current = []
        event.currentTarget.setPointerCapture(event.pointerId)
        setDrag({ tool: 'loop', point })
        setFeedback('Петля перемещается над столом. Отпустите и проведите по открытой чашке, когда будете готовы к штриху.')
        return
      }
      setLoopPosition(point)
      setFeedback(
        rimSeen
          ? 'Петля выбрана. Держите указатель над чашкой, нажмите и ведите, чтобы оставить штрих.'
          : 'Петля выбрана. Откройте пробирку и нажмите на горлышко, чтобы набрать материал.'
      )
      return
    }
    const dishDrawing = object === 'dish' && onAgar(point) && !lid && phase === 'bench'
    if (dishDrawing) {
      if (!loopSelected) { notify('Сначала возьмите петлю со стола.'); return }
      if (!rimSeen) { notify('Сначала наберите материал с горлышка пробирки. Для этого откройте крышку пробирки, поднесите к горлышку петлю и коснитесь пальцем.'); return }
    }
    const tool = dishDrawing ? 'loop' : object
    if (!tool) return
    if (phase === 'running' || (atChamber && !door && tool !== 'loop')) {
      notify(phase === 'running' ? 'Дождитесь окончания анимации роста.' : 'Сначала откройте дверцу термостата.')
      return
    }
    if (tool === 'lid' && atChamber) return
    gesture.current = { pointer: event.pointerId, tool, start: point, point, moved: false, contact: dishDrawing }
    ink.current = []
    if (dishDrawing) {
      appendStrokePoint(ink.current, point)
      setLoopPosition(point)
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ tool, point })
  }

  function moveRaisedLoop(tip: Point) {
    const gap = distance(tip, loopStandCenter)
    if (gap > loopDepartureRadius) loopAwayFromStand.current = true
    if (loopAwayFromStand.current && gap <= loopDockRadius) putLoopDown()
    else setLoopPosition(tip)
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const point = coordinates(event)
    if (!point) return
    const session = gesture.current
    if (!session) {
      if (loopSelected && phase === 'bench' && event.pointerType !== 'touch') {
        moveRaisedLoop(point)
      }
      return
    }
    if (session.pointer !== event.pointerId) return
    const previous = session.point
    session.moved ||= distance(point, session.start) > 5
    session.point = point
    setDrag({ tool: session.tool, point })
    if (session.tool !== 'loop' || phase !== 'bench') return
    const tip = session.offset ? { x: point.x - session.offset.x, y: point.y - session.offset.y } : point
    if (!session.contact) {
      if (session.moved) moveRaisedLoop(tip)
      return
    }
    setLoopPosition(tip)
    if (lid) return
    appendStrokePoint(ink.current, point, previous)
    setDraft([...ink.current])
  }

  function end(event: PointerEvent<SVGSVGElement>) {
    const session = gesture.current
    if (!session || session.pointer !== event.pointerId) return
    gesture.current = undefined
    setDrag(undefined)
    setDraft([])
    const lines = ink.current
    ink.current = []
    if (event.type !== 'pointerup') {
      if (session.tool === 'loop') setLoopPosition(undefined)
      return
    }
    const point = coordinates(event) ?? session.point
    if (session.tool === 'lid') {
      if (session.moved && lid && distance(point, center) > 145) { setLid(false); setFeedback('Чашка открыта.'); logBenchStep('Крышка чашки снята.') }
      else if (session.moved && !lid && distance(point, center) < 95) { setLid(true); setFeedback('Крышка возвращена на чашку.'); logBenchStep('Крышка возвращена на чашку.') }
      return
    }
    if (session.tool === 'loop') {
      const tip = session.offset ? { x: point.x - session.offset.x, y: point.y - session.offset.y } : point
      if (!session.contact && distance(point, session.start) > 5) moveRaisedLoop(tip)
      else if (event.pointerType === 'touch') setLoopPosition(tip)
      const finished = lines.filter(line => line.points.length > 1)
      if (finished.length) {
        setStrokes(current => [...current, ...finished])
        logBenchStep('На поверхности чашки появился штрих.')
      }
      return
    }
    if (!session.moved) return
    if (phase === 'ready' && door && distance(point, center) < 145) {
      setPhase('inspect')
      setFeedback('')
      notify(spots.length
        ? 'На чашке видны условные колонии. Их расположение соответствует участкам, по которым прошла петля.'
        : 'Чашка осталась пустой. Петля не оставила штрихов, поэтому на поверхности нечего визуализировать.', 'result')
      onComplete()
    } else if (phase === 'inside' && door && distance(point, center) < 145) {
      setPhase('bench'); setFeedback('Чашка возвращена на стол.')
    } else if (phase === 'bench' && distance(point, chamber) < 109) {
      if (!lid || !door) { notify(!lid ? 'Верните крышку на чашку.' : 'Откройте термостат за ручку.'); return }
      setPhase('inside'); setFeedback('Чашка на полке термостата. Закройте дверцу.')
    }
  }

  function toggleDoor() {
    if (phase === 'running') { notify('Выдержка ещё идёт.'); return }
    if (door && phase === 'inside') {
      growthTarget.current = createSyntheticColonies(strokes)
      started.current = performance.now()
      setProgress(0); setPhase('running'); setFeedback('')
    }
    setDoor(value => !value)
  }

  function reset() {
    loopAwayFromStand.current = false
    notify('')
    setLid(true); setDoor(false); setPhase('bench')
    setStrokes([]); setBenchJournal([]); setDraft([]); setDrag(undefined); setLoopSelected(false); setLoopPosition(undefined)
    setSpots([]); setProgress(0); setFeedback('')
    setTubeOpen(false); setRimSeen(false)
    gesture.current = undefined
    ink.current = []
  }

  const dish = drag?.tool === 'dish' && gesture.current?.moved ? drag.point : atChamber ? chamber : center
  const cover = drag?.tool === 'lid' ? drag.point : lid ? dish : lidRest
  const scale = atChamber && drag?.tool !== 'dish' ? .51 : 1
  const placementHint = phase === 'bench' && strokes.length > 0
    ? !lid ? 'Когда закончите штрихи, перетащите крышку обратно на чашку.'
      : door ? 'Возьмитесь за внешний ободок чашки и перетащите её на полку термостата.'
        : 'Откройте дверцу термостата за ручку. Затем потяните чашку за внешний ободок и перетащите её на полку.'
    : ''

  return <>
    <MobileGuide>
      <p>{phase === 'running' ? 'Дождитесь завершения выдержки.' :
        phase === 'ready' ? 'Откройте дверцу и верните чашку на стол.' :
        phase === 'inside' ? 'Закройте дверцу термостата.' :
        inspecting ? 'Рассмотрите результат на чашке.' :
        placementHint ? placementHint :
        lid ? 'Перетащите крышку в сторону, чтобы открыть чашку.' :
        loopSelected ? <>Ведите по чашке с нажатой кнопкой мыши или пальцем (в таком случае <strong>перемещайте за ручку</strong>, а наносите на чашу за петлю). Отпустите, чтобы закончить штрих.</> :
        'Возьмите петлю за ручку.'}</p>
      {phase === 'bench' && <button className="secondary mobile-loop-toggle" type="button" aria-pressed={loopSelected}
        onClick={() => {
          if (loopSelected) putLoopDown()
          else { setLoopSelected(true); setLoopPosition(undefined); logBenchStep('Петля взята с подставки.') }
        }}>{loopSelected ? 'Положить петлю' : 'Взять петлю'}</button>}
    </MobileGuide>
    <div className="trainer-board optical-board">
      <div className="trainer-stage optical-stage">
        <WorkbenchViewport captureTouch><svg ref={table} className="optical-table" viewBox="0 0 820 440" aria-label="Интерактивный рабочий стол"
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
          onPointerLeave={event => { if (!gesture.current && event.pointerType !== 'touch') setLoopPosition(undefined) }}>
          <defs>
            <radialGradient id="optical-amber"><stop stopColor="#ae8d64" /><stop offset="1" stopColor="#6e523a" /></radialGradient>
            <linearGradient id="optical-glass" x2="1" y2="1"><stop stopColor="#c7f7fa" stopOpacity=".3" /><stop offset=".56" stopColor="#83bac3" stopOpacity=".07" /><stop offset="1" stopColor="#b5e4ef" stopOpacity=".28" /></linearGradient>
            <radialGradient id="colony-cream" cx=".35" cy=".26"><stop stopColor="#fff9db" /><stop offset=".63" stopColor="#eee3b0" /><stop offset="1" stopColor="#a6975e" /></radialGradient>
            <radialGradient id="colony-amber" cx=".32" cy=".29"><stop stopColor="#fff0cb" /><stop offset=".65" stopColor="#cfb482" /><stop offset="1" stopColor="#816b4e" /></radialGradient>
            <clipPath id="optical-agar"><circle cx={center.x} cy={center.y} r="117" /></clipPath>
          </defs>
          <path d="M16 401h788" stroke="#7798a5" strokeOpacity=".6" strokeWidth="3" />
          <Incubator phase={phase} open={door} progress={progress} onToggle={toggleDoor} />
          <StreakBenchEquipment open={tubeOpen} rimSeen={rimSeen} loopSelected={loopSelected}
            onInspectRim={() => {
              if (!loopSelected) { notify('Возьмите петлю с подставки, чтобы осмотреть горлышко.'); return }
              notify('')
              setRimSeen(true)
            }} onToggleCap={() => {
            setTubeOpen(value => !value)
          }} />
          {(!atChamber || door) && <g transform={`translate(${dish.x} ${dish.y}) scale(${scale}) translate(${-dish.x} ${-dish.y})`}>
            <PetriDish at={dish}>
              <AgarCanvas strokes={[...strokes, ...draft]} spots={inspecting ? spots : undefined} />
            </PetriDish>
          </g>}
          {(!atChamber || (door && !lid) || drag?.tool === 'dish') && <g transform={`translate(${cover.x} ${cover.y})`}
            data-object={atChamber ? 'dish' : 'lid'} className="optical-drag"
            aria-label={lid ? 'Крышка на чашке' : 'Снятая крышка'}>
            <circle r={lid ? 137 : 66} fill="url(#optical-glass)" stroke="#c5f0f5" strokeWidth="2" pointerEvents="none" />
            <circle r={lid ? 117 : 65} fill="transparent" />
            <path d={lid ? 'M-102-81Q-59-132 9-125' : 'M-47-39q30-26 57-22'} fill="none" stroke="#e0fbfe" strokeOpacity=".7" strokeWidth="3" pointerEvents="none" />
          </g>}
          {!inspecting && <>
            <g className="optical-loop-rest" data-active={loopSelected && phase === 'bench'}
              transform={`translate(${loopRest.x} ${loopRest.y})`}
              role={loopSelected && phase === 'bench' ? 'button' : undefined}
              tabIndex={loopSelected && phase === 'bench' ? 0 : undefined}
              aria-label="Положить петлю на подставку"
              onClick={() => { if (loopSelected && phase === 'bench') putLoopDown() }}
              onKeyDown={event => {
                if (loopSelected && phase === 'bench' && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault()
                  putLoopDown()
                }
              }}>
              <rect x="-26" y="-23" width="89" height="57" rx="12" />
              <path d="M-12 11h60m-46-2v-15m38 15v-15" />
              <text x="18" y="26" textAnchor="middle">{loopSelected && phase === 'bench' ? 'Положить петлю' : 'Подставка'}</text>
            </g>
            <InoculationLoop at={loopPosition ?? loopRest} selected={loopSelected} highlighted={rimSeen}
              contact={gesture.current?.contact === true && drag?.tool === 'loop' && onAgar(drag.point)} />
          </>}
        </svg></WorkbenchViewport>
        <EquipmentNotes items={[...streakEquipmentInfo, tubeNote]} />
      </div>
      <div className="trainer-side">
        {!inspecting && <><h2>Рабочий стол</h2>
          <p>{phase === 'ready' ? 'Откройте термостат и верните чашку на стол.' :
            phase === 'running' ? 'Во время выдержки колонии постепенно становятся заметны.' :
            phase === 'inside' ? 'Закройте дверцу за ручку.' :
            placementHint ? placementHint :
            !lid ? (
              !loopSelected
                ? 'Возьмите петлю со стола, чтобы начать.'
                : !rimSeen
                  ? 'Откройте пробирку и коснитесь петлёй её горлышка, чтобы набрать материал.'
                  : 'Нажмите на поверхность и ведите петлю. Отпустите, чтобы поднять её и перейти к другому сектору.'
            ) :

            'Потяните за поверхность крышки, чтобы снять её, затем проведите петлёй по чашке.'}</p>
          {phase === 'running' && <label className="trainer-meter">Рост {progress}%<progress max={100} value={progress} /></label>}
        </>}
        {inspecting && <><h2>Результат опыта</h2><p>{spots.length ? 'Условные колонии видны вдоль нанесённых штрихов.' : 'Без штрихов чашка осталась пустой.'}</p></>}
        <p className="trainer-feedback" role="status">{feedback}</p>
        <ExperimentJournal entries={[...benchJournal, ...streakJournal.slice(0, journalLength)]} />
      </div>
    </div>
    <TrainerOptions hint="Тяните за поверхность крышки, чтобы снять её. Для перемещения чашки возьмите её за наружный ободок. Чтобы освободить указатель, нажмите на подставку петли или клавишу Esc." onReset={reset} />
  </>
}
