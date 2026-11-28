import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { at, Bench, clamp, distance, type BenchGesture, type Point } from '../bench/Bench'
import { EquipmentNotes, ExperimentJournal } from '../EquipmentNote'
import { TrainerOptions } from '../TrainerControls'
import { MobileGuide } from '../bench/MobileGuide'
import { usePracticeNotice } from '../PracticeNotice'
import { CoverSlip, Microscope, MicroscopeSlide, PasteurPipette, StageClamps, WaterSample } from './Microscope'
import { MicroscopeControls } from './MicroscopeControls'
import { MicroscopeViewport, type MicroscopeSettings } from './MicroscopeViewport'
import { createSamples, type Organism } from './MicroorganismEngine'
import { ExperimentResults, LaboratoryJournal, OrganismQuestion } from './LaboratoryJournal'
import './microscopy.css'

const pipetteRest = { x: 332, y: 236 }, slideHome = { x: 204, y: 315 }
const stageDock = { x: 574, y: 285 }, glassRest = { x: 322, y: 320 }, paperHome = { x: 382, y: 367 }
const sampleDocks = [{x: 90,y: 184}, {x: 173,y: 184}, {x: 256,y: 184}]
const defaults: MicroscopeSettings = { objective: 0, coarse: 25, fine: 50, light: 55, x: 300, y: 300 }

const notes = [
  { name: 'Пипетка Пастера', description: 'Резиновая груша создаёт перепад давления. При отпускании сжатой груши в наконечник входит жидкость.' },
  { name: 'Покровное стекло', description: 'Удерживает тонкий слой воды над препаратом. Плавное опускание с наклоном уменьшает захват пузырьков воздуха.' },
  { name: 'Фильтровальная бумага', description: 'Впитывает избыток жидкости у края препарата.' },
  { name: 'Объективы', description: 'Окуляр 10× вместе с объективами 4×, 10× и 40× даёт общее увеличение 40×, 100× и 400×. При большем увеличении видимая область меньше.' },
  { name: 'Фокусировка', description: 'Грубая фокусировка помогает найти изображение на малом увеличении. Точная позволяет подстроить резкость при большом.' },
]

function move(gesture: BenchGesture | undefined, id: string, fallback: Point) {
  return gesture?.id === id && gesture.moved
    ? { x: fallback.x + gesture.point.x - gesture.start.x, y: fallback.y + gesture.point.y - gesture.start.y }
    : fallback
}

export function MicroscopyPractice({ onComplete }: { onComplete: () => void }) {
  const notify = usePracticeNotice()
  const [samples, setSamples] = useState(createSamples)
  const [pipetteDock, setPipetteDock] = useState<number | 'rest' | 'slide'>('rest')
  const [source, setSource] = useState<number>()
  const [sampleNumber, setSampleNumber] = useState<number>()
  const [water, setWater] = useState(0)
  const [amount, setAmount] = useState(0)
  const [squeeze, setSqueeze] = useState(0)
  const [drop, setDrop] = useState(0)
  const [angle, setAngle] = useState(15)
  const [covered, setCovered] = useState(false)
  const [bubbles, setBubbles] = useState(false)
  const [shifted, setShifted] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [clamped, setClamped] = useState(false)
  const [illuminated, setIlluminated] = useState(false)
  const [looking, setLooking] = useState(false)
  const [settings, setSettings] = useState(defaults)
  const settingsStart = useRef(defaults)
  const angleStart = useRef(angle)
  const viewport = useRef<SVGSVGElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const choices = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    board.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (looking && matchMedia('(max-width: 640px)').matches) field.current?.scrollIntoView({ block: 'start' })
  }, [looking])

  function answerOrganism(choice: string) {
    setAnswer(choice)
    if (selected && !observations.some(item => item.id === selected.id)) {
      setObservations(current => [...current, selected])
      log('Объект занесён в журнал наблюдений.')
    }
  }
  const [journal, setJournal] = useState<string[]>([])
  const [selected, setSelected] = useState<Organism>()
  const [answer, setAnswer] = useState<string>()
  const [observations, setObservations] = useState<Organism[]>([])
  const [photos, setPhotos] = useState(0)
  const [results, setResults] = useState<string[]>()
  const [warnings, setWarnings] = useState<string[]>([])
  const [looked, setLooked] = useState(false)
  const slidePosition = mounted
    ? { x: stageDock.x - (settings.x - 300) / 16, y: stageDock.y - (settings.y - 300) / 26 }
    : slideHome
  const coverPosition = { x: slidePosition.x + (shifted ? 22 : 0), y: slidePosition.y }

  useEffect(() => {
    if (!drop) return
    const timer = window.setTimeout(() => setDrop(0), 400)
    return () => clearTimeout(timer)
  }, [drop])

  function log(entry: string) {
    setJournal(current => current.includes(entry) ? current : [...current, entry])
  }

  function warn(entry: string) {
    setWarnings(current => current.includes(entry) ? current : [...current, entry])
  }

  function setSetting(key: keyof MicroscopeSettings, value: number) {
    if (key === 'coarse' && looking && settings.objective === 2 && Math.abs(value-settings.coarse) > 1) {
      warn('Грубая фокусировка на 400× быстро уводила изображение из резкости. На таком увеличении удобнее подстраивать точным винтом.')
    }
    setSettings(current => ({ ...current, [key]: value }))
  }

  function onMove(gesture: BenchGesture) {
    const dx = gesture.point.x - gesture.start.x, dy = gesture.point.y - gesture.start.y
    if (gesture.id === 'rubber-bulb') setSqueeze(clamp(Math.hypot(dx,dy) / 52, .16, 1))
    if (gesture.id === 'cover-angle') setAngle(clamp(angleStart.current + dx * .95 - dy * .6, 0, 75))
    if (gesture.id === 'objective') setSetting('objective', clamp(settingsStart.current.objective + Math.round(dx / 38), 0, 2))
    if (gesture.id === 'light' || gesture.id === 'coarse' || gesture.id === 'fine') {
      setSetting(gesture.id, clamp(settingsStart.current[gesture.id] + dx - dy * .7, 0, 100))
    }
    if (gesture.id === 'stage-x' || gesture.id === 'stage-y') {
      const key = gesture.id === 'stage-x' ? 'x' : 'y'
      setSetting(key, clamp(settingsStart.current[key] + (dx - dy * .7) * 3.6, 45, 555))
    }
  }

  function onEnd(gesture: BenchGesture) {
    const { id, point } = gesture
    if (id === 'objective' && !gesture.moved) { setSetting('objective', (settings.objective + 1) % 3); return }
    if (id === 'rubber-bulb') {
      const amountInGesture = Math.max(.22, squeeze, clamp(distance(point, gesture.start) / 52, 0, 1))
      if (typeof pipetteDock === 'number') {
        setSource(pipetteDock)
        setWater(amountInGesture * 2.9)
        log(`В пипетку набран образец воды №${pipetteDock + 1}.`)
        notify('')
      } else if (pipetteDock === 'slide' && water && source !== undefined && !covered) {
        if (sampleNumber !== undefined && sampleNumber !== source) { notify('На стекле уже другой образец. Нажмите «Взять чистое стекло». Вода в пипетке сохранится.'); setSqueeze(0); return }
        const transferred = Math.min(water, amountInGesture * 2.2)
        setSampleNumber(source)
        setWater(value => Math.max(0, value-transferred))
        setAmount(value => value+transferred)
        setDrop(value => value+1)
        log('На предметное стекло нанесена капля.')
      } else notify('Подведите пипетку к образцу или к свободному предметному стеклу.')
      setSqueeze(0)
      return
    }
    if (!gesture.moved) return
    if (id === 'pasteur') {
      const candidate = sampleDocks.findIndex(dock => distance(point, {x:dock.x, y:dock.y + 18}) < 44)
      setPipetteDock(candidate >= 0 ? candidate : !mounted && distance(point, slideHome) < 77 ? 'slide' : 'rest')
    }
    if (id === 'remove-cover' && distance(point, coverPosition) > 52) {
      setCovered(false); setBubbles(false); setShifted(false)
      log('Покровное стекло снято. Капля осталась на предметном стекле.')
      return
    }
    if (id === 'cover' && distance(point, slidePosition) < 72) {
      if (!amount) { notify('Сначала нанесите на стекло каплю воды.'); return }
      if (covered) return
      const fast = performance.now() - gesture.startedAt < 210
      setBubbles(fast || angle < 30 || angle > 62)
      setShifted(distance(point, slidePosition) > 28)
      setCovered(true)
      log('Препарат накрыт покровным стеклом.')
      notify('')
    }
    if (id === 'paper' && !mounted && distance(point, slideHome) < 72) {
      if (!amount) { notify('На стекле нет жидкости, которую можно впитать.'); return }
      setAmount(value => Math.max(.2, value - .65))
      log('Фильтровальная бумага впитала часть жидкости.')
    }
    if (id === 'slide') {
      if (clamped) { notify('Откройте зажимы, чтобы освободить стекло.'); return }
      if (!mounted && distance(point, stageDock) < 84) {
        if (!amount) { notify('На стекле нет исследуемой капли.'); return }
        setMounted(true)
        if (!covered) warn('Покровное стекло отсутствовало: капля менее стабильна и хуже сохраняет равномерный слой.')
        log('Препарат перенесён на предметный столик.')
      } else if (mounted && distance(point, slideHome) < 80) { setMounted(false); setLooking(false) }
    }
  }

  function view() {
    if (!mounted) { notify('Поместите препарат на предметный столик.'); return }
    if (!illuminated) { notify('Включите освещение микроскопа.'); return }
    if (!clamped) { notify('Зафиксируйте стекло зажимом столика.'); return }
    if (!looked && settings.objective > 0) warn('Поиск начат сразу на большом увеличении. На 40× поле шире, поэтому легче найти объект.')
    setLooked(true)
    setLooking(value => !value)
    log('Открыто поле зрения микроскопа.')
    notify('')
  }

  function photograph() {
    if (!viewport.current || !looking || !illuminated) { notify('Откройте освещённое поле зрения, чтобы сохранить снимок.'); return }
    const svg = viewport.current.cloneNode(true) as SVGSVGElement
    svg.setAttribute('width', '600')
    svg.setAttribute('height', '600')
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `микрофото-${(sampleNumber ?? 0)+1}-${photos+1}.svg`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setPhotos(value => value + 1)
  }

  function finish() {
    if (!observations.length || sampleNumber === undefined) { notify('Найдите объект в поле зрения и определите его группу.'); return }
    const issues = [...warnings]
    if (bubbles) issues.push('Пузырьки под стеклом закрыли часть поля. Они появились при резком опускании или слишком малом наклоне.')
    if (shifted) issues.push('Покровное стекло смещено. Его край перекрывает часть изображения.')
    if (amount < .9) issues.push('Воды мало, поэтому доступная область наблюдения уменьшилась.')
    if (amount > 2.4) issues.push('Избыток воды вызвал дрейф материала. Его можно уменьшить фильтровальной бумагой.')
    const focus = settings.coarse + (settings.fine-50)*.16
    if (Math.abs(focus - (44 + settings.objective * 3 + (bubbles ? 1.8 : 0))) > 7) issues.push('В конце исследования изображение было размыто из-за фокусировки.')
    if (!illuminated || settings.light < 27 || settings.light > 83) issues.push('Освещение на момент заключения мешало различать детали.')
    setResults(issues)
    notify(`Образец №${sampleNumber+1} исследован. Определено объектов: ${observations.length}. ${issues.length ? 'Последствия ошибок указаны в заключении.' : 'Препарат и микроскоп настроены для наблюдения.'}`, 'result')
    onComplete()
  }

  function clearSlide() {
    setSampleNumber(undefined); setAmount(0); setSqueeze(0); setDrop(0)
    setCovered(false); setBubbles(false); setShifted(false); setMounted(false); setClamped(false)
    setLooking(false); setSelected(undefined); setAnswer(undefined)
    setObservations([]); setResults(undefined); setWarnings([]); setLooked(false)
  }

  function replaceSlide() {
    notify('')
    clearSlide()
    setJournal([
      'Старый препарат заменён чистым предметным стеклом.',
      ...(water > 0 && source !== undefined ? [`В пипетке осталась вода из образца №${source + 1}.`] : []),
    ])
  }

  function reset() {
    notify(''); clearSlide(); setSamples(createSamples()); setPipetteDock('rest'); setSource(undefined)
    setWater(0); setAngle(15); setIlluminated(false); setSettings(defaults); setJournal([]); setPhotos(0)
  }

  return <>
    <MobileGuide>
      <p>{looking ? 'Коснитесь микроорганизма в поле зрения.' :
        !amount ? 'Наберите воду пипеткой, потянув ее грушу вверх и нанесите каплю на стекло.' :
        !covered && !mounted ? 'Ползунком задайте наклон около 45°. Подведите край покровного стекла к капле и плавно опустите.' :
        !mounted ? 'Перетащите препарат на столик микроскопа.' :
        'Закройте зажимы, включите лампу и нажмите на окуляр.'}</p>
      {looking && <button type="button" className="secondary" onClick={() => field.current?.scrollIntoView({ block: 'start' })}>К полю зрения</button>}
    </MobileGuide>
    <div className="trainer-board microscopy-board" ref={board}>
      <div className="trainer-stage">
        <Bench captureTouch label="Стол для приготовления и изучения микропрепарата"
          onStart={gesture => {
            settingsStart.current = settings; angleStart.current = angle
            if (gesture.id === 'rubber-bulb') setSqueeze(.16)
          }} onMove={onMove} onEnd={onEnd} onCancel={() => setSqueeze(0)}>
          {gesture => {
            const pl = typeof pipetteDock === 'number' ? { x: sampleDocks[pipetteDock].x, y: 211 }
              : pipetteDock === 'slide' ? { x: slideHome.x, y: slideHome.y-23 } : pipetteRest
            const cover = move(gesture, 'cover', glassRest)
            const removingCover = gesture?.id === 'remove-cover' && gesture.moved
            return <>
              <g fill="#bcd8e1" fontSize="13" pointerEvents="none"><text x="70" y="148">Образцы воды</text><text x="140" y="383">Подготовка препарата</text></g>
              {sampleNumber !== undefined && <g className="micro-replace-slide" role="button" tabIndex={0}
                aria-label="Взять чистое стекло" onClick={replaceSlide} onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); replaceSlide() }
                }}>
                <rect x="109" y="407" width="190" height="32" rx="8" />
                <text x="204" y="427" textAnchor="middle">Взять чистое стекло</text>
              </g>}
              {sampleDocks.map((point, index) => <WaterSample key={index} point={point} index={index} />)}
              <Microscope settings={settings} illuminated={illuminated}
                onLighting={() => { setIlluminated(value => !value); if (!illuminated) log('Освещение включено.') }}
                onEyepiece={view} onSetting={setSetting} />
              <MicroscopeSlide point={clamped ? slidePosition : move(gesture, 'slide', slidePosition)}
                amount={amount} covered={covered && !removingCover} shifted={shifted} bubbles={bubbles} />
              <StageClamps clamped={clamped} onToggle={() => {
                if (!mounted) { notify('Сначала положите препарат на столик.'); return }
                setClamped(value => !value)
              }} />
              {!covered && <CoverSlip point={cover} angle={angle} />}
              {removingCover && <CoverSlip point={move(gesture, 'remove-cover', coverPosition)} angle={45} />}
              <g transform={at(move(gesture, 'paper', paperHome))} className="bench-object" data-grab="paper">
                <title>Фильтровальная бумага</title><rect className="micro-touch-target" x="-37" y="-28" width="74" height="56" rx="8" fill="transparent" /><path d="M-29-21h58v42h-58Z" fill="#e4e9d9" stroke="#f8fff1" />
                <path d="M-23-15h46m-46 5h46m-46 5h46m-46 5h46m-46 5h46m-46 5h46m-46 5h46" stroke="#84968a" opacity=".35" />
                <text y="42" textAnchor="middle" fill="#d6e9e9" fontSize="12">Фильтровальная бумага</text>
              </g>
              <PasteurPipette point={move(gesture, 'pasteur', pl)} liquid={water} squeeze={squeeze} />
              {drop > 0 && <g key={drop} transform={at({x:slideHome.x,y:slideHome.y-23})} pointerEvents="none">
                <ellipse className="micro-drop" rx="3.2" ry="4.6" fill="#a4f0f7" />
              </g>}
              {gesture?.id === 'cover' && distance(gesture.point, slidePosition) < 91 && <g className="micro-prep-inset" pointerEvents="none">
                <rect x="52" y="14" width="294" height="94" rx="10" fill="#132f40" stroke="#a0d7dd" />
                <rect x="78" y="79" width="177" height="9" rx="3" fill="#a0d8e6" opacity=".55" />
                <ellipse cx="182" cy="78" rx="23" ry="8" fill="#85d7ef" opacity=".65" />
                <path d="M182 76h86" stroke="#c7f1f4" strokeWidth="4" transform={`rotate(${-angle} 182 76)`} />
                <text x="268" y="75" fill="#edf7fc" fontSize="19">{Math.round(angle)}°</text>
              </g>}
            </>
          }}
        </Bench>
        {amount > 0 && !covered && <label className="micro-cover-control">
          <span>Наклон покровного стекла <strong>{Math.round(angle)}°</strong></span>
          <input type="range" min={0} max={75} value={angle} onChange={event => setAngle(Number(event.target.value))} />
          <span>Установите угол около 45°: сначала коснитесь капли одним краем, затем опустите стекло. Так под ним меньше пузырьков.</span>
        </label>}
        <EquipmentNotes items={notes} />
      </div>
      <div className="trainer-side micro-observation" ref={field}>
        <h2>{looking ? 'Поле зрения' : 'Рабочий порядок'}</h2>
        {looking && illuminated && sampleNumber !== undefined
          ? <><p className="micro-pick-instruction">Нажмите на любой микроорганизм в круглом поле зрения и выберите его группу в журнале ниже.</p>
            <MicroscopeControls settings={settings} onChange={setSetting} />
            <MicroscopeViewport sample={samples[sampleNumber]} settings={settings} amount={amount} bubbles={bubbles} shifted={shifted}
            selectedId={selected?.id} onPick={item => {
              setSelected(item); setAnswer(undefined)
              if (matchMedia('(max-width: 640px)').matches) requestAnimationFrame(() => choices.current?.scrollIntoView({ block: 'nearest' }))
            }} svgRef={viewport} />
            <div className="micro-mobile-choice" ref={choices}>
              {selected && <OrganismQuestion active={selected} answer={answer} onAnswer={answerOrganism} />}
              <button type="button" className="secondary" onClick={() => board.current?.scrollIntoView({ block: 'start' })}>К настройкам микроскопа</button>
            </div>
            <p>Общее увеличение {[40, 100, 400][settings.objective]}×.</p></>
          : <p>{looking ? 'Поле тёмное. Включите лампу.' : !amount
            ? 'Перенесите пипетку к одному из образцов. Потяните за грушу, отпустите, затем повторите движение над стеклом.'
            : !mounted && !covered ? 'Задайте наклон стекла около 45° ползунком или за уголок. Подведите один край к капле и плавно опустите.'
            : !mounted ? 'Перенесите препарат на столик микроскопа.'
            : 'Зафиксируйте стекло, включите лампу и коснитесь окуляра.'}</p>}
        {covered
          ? <p>Потяните за маленькое стекло в центре, чтобы снять его. Чтобы перенести препарат, берите большое стекло за край.</p>
          : null}
        <ExperimentJournal entries={journal} />
      </div>
    </div>
    {looked && <LaboratoryJournal active={selected} answer={answer} observations={observations}
      onAnswer={answerOrganism} onPhoto={photograph} onFinish={finish} savedCount={photos} />}
    {results && sampleNumber !== undefined && <ExperimentResults sample={sampleNumber} issues={results} observations={observations} />}
    <TrainerOptions hint="Ищите объекты при 40×. Винты столика перемещают тот же препарат. После выбора объекта укажите группу в журнале. Для другого образца нажмите «Взять чистое стекло»." onReset={reset} />
  </>
}

