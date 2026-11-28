import { useEffect, useRef, useState } from 'react'
import { EquipmentNotes, ExperimentJournal } from '../EquipmentNote'
import { TrainerOptions } from '../TrainerControls'
import { MobileGuide } from '../bench/MobileGuide'
import { usePracticeNotice } from '../PracticeNotice'
import { at, Bench, clamp, distance, type BenchGesture, type Point } from '../bench/Bench'
import { acidity, addNote, advanceFlow, baseMolarity, capacity, decimal, newTitration, pipetteMark, reading, tint } from './TitrationEngine'
import { Bottle, Burette, BuretteScale, BuretteStopcock, DropletAnimation, ErlenmeyerFlask, IndicatorDropper,
  PipetteFiller, PipetteMeniscus, VolumetricPipette } from './TitrationGlass'
import { LaboratoryReport } from './LaboratoryReport'
import './titration.css'

const openValveSetting = 44
const clampPoint = { x: 506, y: 56 }, buretteShelf = { x: 103, y: 48 }
const flaskShelf = { x: 310, y: 300 }, flaskDock = { x: 506, y: 333 }
const funnelShelf = { x: 206, y: 102 }, funnelDock = { x: 506, y: 53 }
const acidBath = { x: 142, y: 340 }, pipetteShelf = { x: 243, y: 239 }
const supplies: Record<string, Point> = {
  base: { x: 646, y: 390 }, acid: acidBath, indicator: { x: 703, y: 386 }, bulb: { x: 193, y: 213 }, waste: { x: 410, y: 341 },
}

const notes = [
  { name: 'Бюретка', description: 'Отмеряет внесённую щёлочь. Показания растут сверху вниз, разность двух отсчётов даёт расход.' },
  { name: 'Кран', description: 'Открывает или перекрывает капельную подачу. Нажмите один раз, чтобы открыть, и ещё раз, чтобы закрыть.' },
  { name: 'Пипетка Мора', description: 'Единственная метка соответствует 25 мл. Используйте грушу и совмещайте с меткой нижнюю точку мениска.' },
  { name: 'Колба и индикатор', description: 'Фенолфталеин остаётся бесцветным в кислой среде. При небольшом избытке основания появляется устойчивая розовая окраска.' },
]

function SavedReadings({ initial, final, announce = false }: {
  initial: number | null; final: number | null; announce?: boolean
}) {
  if (initial === null) return null

  return <dl className="titration-readings" aria-label="Записанные отсчёты" aria-live={announce ? 'polite' : undefined}>
    <div><dt>Начальный отсчёт</dt><dd>{decimal(initial, 2)} мл</dd></div>
    {final !== null && <>
      <div><dt>Конечный отсчёт</dt><dd>{decimal(final, 2)} мл</dd></div>
      <div><dt>Расход раствора</dt><dd>{decimal(final - initial, 2)} мл</dd></div>
    </>}
  </dl>
}

export function TitrationPractice({ onComplete }: { onComplete: () => void }) {
  const notify = usePracticeNotice()
  const [state, setState] = useState(newTitration)
  const [mounted, setMounted] = useState(false)
  const [funnel, setFunnel] = useState(false)
  const [fitted, setFitted] = useState(false)
  const [pipette, setPipette] = useState<'shelf' | 'acid'>('shelf')
  const [target, setTarget] = useState<'flask' | 'waste' | 'bench'>('bench')
  const [filling, setFilling] = useState<'base' | 'indicator' | 'acid'>()
  const [zoomScale, setZoomScale] = useState(false)
  const [journal, setJournal] = useState<string[]>([])
  const [reportKey, setReportKey] = useState(0)
  const [resultNotes, setResultNotes] = useState<string[]>()
  const pipetteVolumeAtStart = useRef(0)
  const priorMix = useRef<Point>()
  const report = useRef<HTMLDivElement>(null)
  const showedEndpointNotice = useRef(false)
  const canRecordInitial = mounted && state.initial === null && state.level > 0 && state.valve === 0
  const initialHint = canRecordInitial
    ? funnel
      ? 'Бюретка заполнена. Снимите воронку и запишите начальный отсчёт по шкале.'
      : 'Запишите начальный отсчёт по шкале, прежде чем добавлять раствор в колбу.'
    : ''
  const hasReport = state.final !== null && state.acidVolume > 0
  const endpointHint = state.final === null && state.initial !== null && state.acidVolume > 0 &&
    state.mixing >= .85 && tint(state) > 0
    ? state.valve > 0
      ? 'Окраска осталась розовой после перемешивания. Закройте кран и запишите конечный отсчёт.'
      : 'Окраска осталась розовой после перемешивания. Запишите конечный отсчёт, чтобы перейти к расчётам.'
    : ''

  useEffect(() => {
    if (hasReport) report.current?.scrollIntoView({ block: 'start' })
  }, [hasReport, reportKey])
  useEffect(() => {
    if (!endpointHint || showedEndpointNotice.current) return
    showedEndpointNotice.current = true
    notify(endpointHint, 'hint')
  }, [endpointHint, notify])

  const activeFlow = mounted && (state.valve > 0 && state.level > 0 || state.cloud > 0)

  useEffect(() => {
    if (!activeFlow) return
    let frame = 0
    let previous = performance.now()
    function tick(now: number) {
      if (now - previous >= 34) {
        const dt = Math.min(.09, (now - previous) / 1000)
        previous = now
        setState(value => advanceFlow(value, dt, target))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [activeFlow, target])

  useEffect(() => {
    if (!filling) return
    const timer = window.setTimeout(() => setFilling(undefined), 680)
    return () => clearTimeout(timer)
  }, [filling])

  function log(entry: string) {
    setJournal(current => current.includes(entry) ? current : [...current, entry])
  }

  function position(gesture: BenchGesture | undefined, id: string, fallback: Point) {
    if (gesture?.id !== id || !gesture.moved) return fallback
    return { x: fallback.x + gesture.point.x - gesture.start.x, y: fallback.y + gesture.point.y - gesture.start.y }
  }

  function toggleValve() {
    const next = state.valve ? 0 : openValveSetting
    setState(current => ({ ...current, valve: next, pendingDrop: next === 0 ? 0 : current.pendingDrop,
      final: next > 0 ? null : current.final }))
    if (next > 0) setResultNotes(undefined)
  }

  function onMove(gesture: BenchGesture) {
    const delta = gesture.point.x - gesture.start.x - (gesture.point.y - gesture.start.y) * .6
    if (gesture.id === 'bulb' && fitted && pipette === 'acid') {
      setState(current => ({ ...current, pipetteVolume: clamp(pipetteVolumeAtStart.current + delta / 4, 0, 30) }))
    }
    if (gesture.id === 'flask' && target === 'flask') {
      const increment = priorMix.current ? distance(gesture.point, priorMix.current) : 0
      priorMix.current = gesture.point
      if (increment > 1) {
        setState(current => ({ ...current, mixing: Math.min(1, current.mixing + increment / 155),
          cloud: Math.max(0, current.cloud - increment / 125) }))
      }
    }
  }

  function onEnd(gesture: BenchGesture) {
    if (!gesture.moved) {
      if (gesture.id === 'burette' && mounted) setZoomScale(value => !value)
      return
    }
    const point = gesture.point
    const near = (x: number, y: number, radius = 68) => distance(point, { x, y }) < radius
    switch (gesture.id) {
      case 'burette':
        if (near(506, 145, 122)) { setMounted(true); log('Бюретка закреплена вертикально.'); notify('') }
        return
      case 'funnel':
        if (!mounted) { notify('Сначала закрепите бюретку на штативе.'); return }
        if (funnel) setFunnel(false)
        else if (near(506, 56, 80)) setFunnel(true)
        return
      case 'base':
        if (!near(506, 65, 90)) return
        if (!mounted || !funnel) { notify('Для заполнения установите бюретку и поместите воронку в горлышко.'); return }
        setFilling('base')
        setState(current => ({ ...current, level: capacity, tipAir: current.level > 0 ? current.tipAir : .3,
          final: null, notes: current.valve > 0 ? addNote(current, 'При заполнении кран остался открытым: уровень продолжал падать.') : current.notes }))
        log('Бюретка заполнена раствором NaOH.')
        return
      case 'bulb':
        if (!fitted && near(243, 135, 75)) { setFitted(true); log('Груша присоединена к пипетке.') }
        return
      case 'pipette':
        if (near(acidBath.x, acidBath.y - 32, 77)) {
          if (!fitted) { notify('Присоедините грушу к верхней части пипетки.'); return }
          setPipette('acid')
          log('Наконечник пипетки в исследуемом растворе.')
        } else {
          const flask = target === 'flask' ? flaskDock : flaskShelf
          if (near(flask.x, flask.y, 75) && state.pipetteVolume > 0) {
            if (state.acidVolume > 0 || state.baseInFlask > 0) { notify('В колбе уже есть проба. Для другого измерения начните заново.'); return }
            setFilling('acid')
            setState(current => ({ ...current, acidVolume: current.pipetteVolume, pipetteVolume: 0,
              notes: Math.abs(current.pipetteVolume - pipetteMark) > .19
                ? addNote(current, 'Метка пипетки не была совмещена с мениском: объём пробы отличается от 25 мл.') : current.notes }))
            log('Аликвота кислоты перенесена в колбу.')
          }
          setPipette('shelf')
        }
        return
      case 'indicator': {
        const flask = target === 'flask' ? flaskDock : flaskShelf
        if (!near(flask.x, flask.y, 90)) return
        if (!state.acidVolume) { notify('Сначала перенесите кислоту в колбу.'); return }
        setFilling('indicator')
        setState(current => ({ ...current, indicator: current.indicator + 2 }))
        log('В колбу добавлен фенолфталеин.')
        return
      }
      case 'flask':
        if (near(506, 363, 85)) {
          setTarget('flask')
          if (state.acidVolume) log('Колба с пробой стоит под бюреткой.')
        } else if (target === 'flask' && distance(gesture.start, point) > 105) setTarget('bench')
        if ((priorMix.current && target === 'flask') && distance(gesture.start, point) > 8) log('Раствор перемешан движением колбы.')
        return
      case 'waste':
        if (near(506, 373, 78)) { setTarget('waste'); log('Ёмкость для слива поставлена под наконечник.') }
        return
    }
  }

  function record(final: boolean) {
    if (!mounted || state.level <= 0 || state.valve) {
      notify('Для отсчёта остановите подачу и проверьте, что в бюретке есть раствор.')
      return
    }
    if (final && (state.initial === null || state.baseInFlask < .05 || !state.acidVolume)) {
      notify('Запишите начальный отсчёт и проведите титрование пробы.')
      return
    }
    setState(current => ({ ...current, [final ? 'final' : 'initial']: reading(current),
      notes: !final && current.tipAir > .01 ? addNote(current, 'Начальный отсчёт сделан до заполнения наконечника.') :
        !final && funnel ? addNote(current, 'Воронка осталась в бюретке при начальном отсчёте.') : current.notes }))
    if (final) setReportKey(value => value + 1)
    log(final ? 'Конечный отсчёт зафиксирован.' : 'Начальный отсчёт зафиксирован.')
    notify('')
  }

  function evaluate(valid: boolean) {
    if (!valid) { notify('В протоколе есть расхождения. Сверьте мениски, разность отсчётов и расчёт по формуле 1:1.'); return }
    const errors = [...state.notes]
    const equivalence = state.acidMolarity * state.acidVolume / baseMolarity
    if (state.baseInFlask < equivalence - .08) errors.push('Щёлочи недостаточно для нейтрализации пробы.')
    if (state.baseInFlask > equivalence + .25) errors.push('Добавлен избыток щёлочи. Расчёт по расходу завышает концентрацию.')
    if (state.mixing < .72) errors.push('Недостаточное перемешивание: локальную окраску легко принять за конечную точку.')
    if (!state.indicator && !errors.includes('Без индикатора цвет не показывает конечную точку.')) errors.push('Индикатор не добавлен.')
    setResultNotes(errors)
    notify(`Протокол принят. Заданная концентрация пробы ${decimal(state.acidMolarity, 4)} моль/л. ${errors.length ? 'Разбор отклонений приведён под протоколом.' : 'Заметных отклонений в ходе опыта нет.'}`, 'result')
    onComplete()
  }

  function reset() {
    showedEndpointNotice.current = false
    notify('')
    setState(previous => newTitration(previous.acidMolarity))
    setMounted(false); setFunnel(false); setFitted(false); setPipette('shelf'); setTarget('bench')
    setFilling(undefined); setJournal([]); setResultNotes(undefined); setZoomScale(false)
    setReportKey(key => key + 1)
  }

  return <>
    <MobileGuide><p role="status">{endpointHint || initialHint || (!mounted ? 'Перетащите бюретку в зажим.' : !state.level && state.initial === null
      ? 'Поставьте воронку и заполните бюретку.'
      : !state.acidVolume ? 'Подготовьте пробу пипеткой и перенесите её в колбу.'
      : 'Следите за мениском и окраской. Нажимайте на кран, чтобы открывать и закрывать его. Перемешивайте колбу.')}</p>
      {canRecordInitial && <button type="button" className="primary" onClick={() => record(false)}>Записать начальный отсчёт</button>}
    </MobileGuide>
    <div className="trainer-board titration-board">
      <div className="trainer-stage">
        {mounted && <div className="titration-record-controls">
          {state.initial === null
            ? <button type="button" className="primary titration-initial-record" disabled={!canRecordInitial} onClick={() => record(false)}>Записать начальный отсчёт</button>
            : <button className={endpointHint && !state.valve ? "primary" : "secondary"} onClick={() => record(true)}>Записать конечный отсчёт</button>}
          <SavedReadings initial={state.initial} final={state.final} announce />
        </div>}
        <div className="titration-workbench">
          <Bench captureTouch label="Стол для титрования" onStart={gesture => {
            pipetteVolumeAtStart.current = state.pipetteVolume
            priorMix.current = gesture.point
          }} onMove={onMove} onEnd={onEnd}>
            {gesture => {
              const bp = mounted ? clampPoint : position(gesture, 'burette', buretteShelf)
              const fp = position(gesture, 'flask', target === 'flask' ? flaskDock : flaskShelf)
              const pp = position(gesture, 'pipette', pipette === 'acid' ? { x: 142, y: 319 } : pipetteShelf)
              const fn = position(gesture, 'funnel', funnel ? funnelDock : funnelShelf)
              return <>
                <path d="M544 60v339m-43 0h132M493 127h51" fill="none" stroke="#7396a6" strokeWidth="8" strokeLinecap="round"/>
                {!mounted && <path d="M506 54v222" stroke="#98d5da" strokeDasharray="6 7" strokeOpacity=".55"/>}
                <Bottle id="acid" point={acidBath} label="HCl" color="#b1cad3" />
                <Bottle id="base" point={filling === 'base' ? { x: 576, y: 77 } : position(gesture, 'base', supplies.base)} label="NaOH" color="#88d8e1"
                  tilted={filling === 'base' || (gesture?.id === 'base' && distance(gesture.point, funnelDock) < 115)} />
                <IndicatorDropper point={position(gesture, 'indicator', supplies.indicator)} />
                <Burette point={bp} level={state.level} air={state.tipAir} />
                {mounted && <BuretteStopcock point={{ x: bp.x, y: bp.y + 233 }} open={state.valve > 0} onToggle={toggleValve} />}
                <g className="bench-object" data-grab="funnel" transform={at(fn)}><title>Воронка</title><rect className="titration-touch-target" x="-38" y="-36" width="76" height="62" rx="9" fill="transparent" />
                  <path d="M-22-24h44L5-5v21H-5V-5Z" fill="url(#bench-glass)" stroke="#bcf1f4" strokeWidth="2" /></g>
                <VolumetricPipette point={pp} fitted={fitted} volume={state.pipetteVolume} />
                {!fitted && <PipetteFiller point={position(gesture, 'bulb', supplies.bulb)} />}
                <g className="bench-object" data-grab="waste" transform={at(position(gesture, 'waste', target === 'waste' ? { x: 506, y: 349 } : supplies.waste))}>
                  <title>Ёмкость для слива</title><rect className="titration-touch-target" x="-33" y="-9" width="66" height="78" rx="9" fill="transparent" /><path d="M-24 0h48l-5 61h-38Z" fill="url(#bench-glass)" stroke="#c4e6ec" strokeWidth="2" />
                  <text y="42" textAnchor="middle" fill="#d4e8ef" fontSize="11">Слив</text></g>
                <ErlenmeyerFlask point={fp} state={state} swirling={gesture?.id === 'flask' ? clamp((gesture.point.x - gesture.start.x) / 2, -23, 23) : 0} />
                <DropletAnimation state={state} x={506} y={319}/>
                {filling && <path className="titration-pour" d={filling === 'base' ? 'M562 18Q526 13 507 47'
                  : `M${fp.x} ${fp.y - 27}v36`} fill="none" stroke={filling === 'indicator' ? '#edbad5' : '#b5f3ff'} strokeWidth="3" pointerEvents="none" />}
                <g fill="#b8d4dd" fontSize="13" pointerEvents="none"><text x="111" y="430">Исследуемый раствор</text><text x="471" y="452">Под бюреткой</text></g>
              </>
            }}
          </Bench>
          {pipette === 'acid' && <div className="titration-inset titration-pipette-overlay" role="group" aria-label="Объём в пипетке">
            <PipetteMeniscus volume={state.pipetteVolume} />
            <div>
              <strong>{decimal(state.pipetteVolume, 1)} мл</strong>
              <p>Двигайте грушу до метки 25 мл.</p>
            </div>
          </div>}
        </div>
        <EquipmentNotes items={notes} />
      </div>
      <div className="trainer-side">
        <h2>Рабочий порядок</h2>
        <p className="titration-workflow-hint">{!mounted ? 'Перетащите бюретку в зажим штатива.'
          : !state.level && state.initial === null ? 'Поставьте воронку и поднесите NaOH. После заполнения снимите воронку.'
          : !state.acidVolume ? 'Присоедините грушу, перенесите пипетку к HCl и потяните за грушу, чтобы совместить мениск с меткой.'
          : 'Подведите колбу, добавьте индикатор и нажмите на кран, чтобы открыть его. Повторное нажатие закроет кран. Перемешивайте колбу небольшими круговыми движениями.'}</p>

        {mounted && <button className="secondary" onClick={() => setZoomScale(value => !value)} aria-expanded={zoomScale}>Шкала бюретки</button>}
        {zoomScale && <svg viewBox="-27 -13 115 350" className="titration-scale" aria-label="Увеличенная шкала бюретки">
          <defs><linearGradient id="titration-scale-glass"><stop stopColor="#91dae9" stopOpacity=".23" /></linearGradient></defs>
          <BuretteScale level={state.level} zoom />
        </svg>}
        <ExperimentJournal entries={journal} />
      </div>
    </div>
    {hasReport && <div ref={report} className="titration-report-anchor">
      <SavedReadings initial={state.initial} final={state.final} />
      <LaboratoryReport key={reportKey} state={state} onEvaluate={evaluate} />
    </div>}
    {resultNotes && <div className="titration-report">
      <h2>Разбор результата</h2>
      <p>Расчётный pH в конце опыта {decimal(acidity(state))}. Истинная концентрация пробы {decimal(state.acidMolarity, 4)} моль/л.</p>
      {resultNotes.length ? <ul>{resultNotes.map(note => <li key={note}>{note}</li>)}</ul> : <p>Замечаний нет.</p>}
    </div>}
    <TrainerOptions onReset={reset} hint="Проверьте наконечник: подставьте ёмкость для слива, нажмите на кран, чтобы открыть его до заполнения наконечника, затем закройте его и зафиксируйте отсчёт по нижнему мениску. Близко к конечной точке ненадолго открывайте кран и перемешивайте колбу." />
  </>
}

