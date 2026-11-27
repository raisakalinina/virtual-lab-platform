import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Droplets, Flame, FlaskConical, Thermometer, Waves } from 'lucide-react'
import { distillationParts, distillationPhases, distillationSlots, equipmentSources } from '../../data/labPractices'
import { DistillationScene, type SlotId } from './DistillationScene'
import { draggablePart, DropZone, TrainerOptions } from './TrainerControls'
import { MobileGuide } from './bench/MobileGuide'
import { usePracticeNotice } from './PracticeNotice'
import { EquipmentNote, EquipmentNotes, ExperimentJournal } from './EquipmentNote'
import { distillationEquipmentInfo } from '../../data/practiceEquipmentInfo'

type Part = keyof typeof distillationParts
import { WorkbenchViewport } from './bench/WorkbenchViewport'

type Assembly = Partial<Record<SlotId, Part>>
type Slot = typeof distillationSlots[number]

const positions: Record<SlotId, [number, number]> = {
  flask: [205, 216], condenser: [391, 193], thermometer: [205, 53],
  receiver: [542, 288], lower: [468, 251], upper: [335, 123],
}
const images: Partial<Record<Part, string>> = {
  wurtz: '/images/schematic/wurtz-flask.svg',
  kjeldahl: '/images/kjeldahl-flask.svg',
  condenser: '/images/liebig-condenser.svg',
}

function PartImage({ part }: { part: Part }) {
  const image = images[part]
  if (image) return <img src={image} alt="" draggable={false} />
  const Icon = part === 'thermometer' ? Thermometer : part === 'receiver' ? FlaskConical : Waves
  return <Icon aria-hidden="true" />
}

function at(point: [number, number]) {
  return { left: point[0] / 680 * 100 + '%', top: point[1] / 350 * 100 + '%' }
}

export function DistillationPractice({ onComplete }: { onComplete: () => void }) {
  const notify = usePracticeNotice()
  const [selected, setSelected] = useState<Part>()
  const [installed, setInstalled] = useState<Assembly>({})
  const [water, setWater] = useState(false)
  const [phase, setPhase] = useState(-1)
  const [feedback, setFeedback] = useState('')
  const [drag, setDrag] = useState<{ part: Part; x: number; y: number }>()
  const touch = useRef<{ id: number; part: Part; x: number; y: number; moved: boolean }>()
  const suppressClick = useRef(false)
  const complete = phase === distillationPhases.length
  const assembled = distillationSlots.every(slot => installed[slot.id] === slot.part)

  useEffect(() => {
    if (phase < 0 || complete) return
    const timer = window.setTimeout(() => {
      if (phase === distillationPhases.length - 1) {
        notify('Дистиллят собран. Пар охладился во внутренней трубке холодильника, сконденсировался и стёк в приёмник. Охлаждающая вода шла отдельно по рубашке.', 'result')
        onComplete()
      }
      setPhase(phase + 1)
    }, 1700)
    return () => clearTimeout(timer)
  }, [phase, complete, notify, onComplete])

  function place(slot: Slot, dragged?: string) {
    if (phase !== -1) return
    if (installed[slot.id]) return
    const part = dragged || selected
    if (part !== slot.part) {
      notify(part ? slot.error : 'Выберите деталь на полке, затем нажмите на место установки.')
      return
    }
    setInstalled(current => ({ ...current, [slot.id]: slot.part }))
    notify('')
    setSelected(undefined)
    setFeedback(distillationParts[slot.part] + ' на месте.')
  }

  function startTouch(event: PointerEvent<HTMLButtonElement>, part: Part) {
    suppressClick.current = false
    if (event.pointerType === 'mouse' || !event.isPrimary) return
    touch.current = { id: event.pointerId, part, x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveTouch(event: PointerEvent<HTMLButtonElement>) {
    const session = touch.current
    if (!session || session.id !== event.pointerId) return
    session.moved ||= Math.hypot(event.clientX - session.x, event.clientY - session.y) > 7
    if (session.moved) setDrag({ part: session.part, x: event.clientX, y: event.clientY })
  }

  function endTouch(event: PointerEvent<HTMLButtonElement>) {
    const session = touch.current
    if (!session || session.id !== event.pointerId) return
    touch.current = undefined
    setDrag(undefined)
    if (!session.moved || event.type !== 'pointerup') return
    suppressClick.current = true
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-dist-slot]')
    const slot = distillationSlots.find(item => item.id === target?.dataset.distSlot)
    if (slot) place(slot, session.part)
    else notify('Перетащите деталь на отмеченное место установки.')
  }

  function check() {
    const missing = distillationSlots.find(slot => !installed[slot.id])
    if (missing || !water) {
      setFeedback('')
      notify(missing?.error ?? 'Откройте кран подачи воды, чтобы заполнить рубашку до включения нагревателя.')
    } else {
      notify('')
      setFeedback('Сборка проверена. Можно начать виртуальную перегонку.')
    }
  }

  function reset() {
    notify('')
    setSelected(undefined)
    setInstalled({})
    setWater(false)
    setPhase(-1)
    setFeedback('')
    setDrag(undefined)
    touch.current = undefined
  }

  function toggleWater() {
    if (phase !== -1) return
    if (!installed.lower || !installed.upper) { notify('Сначала подсоедините оба шланга охлаждающей воды.'); return }
    notify('')
    setWater(!water)
    setFeedback(water ? 'Подача воды закрыта.' : 'Вода заполняет рубашку снизу и выходит сверху.')
  }

  function heat() {
    if (phase !== -1) return
    if (!assembled || !water) { check(); return }
    notify('')
    setPhase(0)
  }

  return <>
    <MobileGuide>Перетащите детали на схему. Затем откройте кран и включите нагрев.</MobileGuide>
    <div className="trainer-board distillation-board">
      <div className="trainer-stage">
        <WorkbenchViewport><div className="distillation-setup" aria-label="Места соединения">
          <DistillationScene installed={installed} water={water} phase={phase} />
          {phase === -1 && distillationSlots.filter(slot => !installed[slot.id]).map(slot =>
            <div key={slot.id} className="distillation-slot" style={at(positions[slot.id])} data-dist-slot={slot.id}>
              <DropZone onPlace={part => place(slot, part)} active={!!selected || !!drag}>
                <span aria-hidden="true">+</span><span className="sr-only">{slot.label}</span>
              </DropZone>
              <span className="distillation-slot-label" aria-hidden="true">{slot.label}</span>
            </div>)}
          <button className="secondary distillation-device" style={at([624, 284])} type="button" onClick={toggleWater}
            disabled={phase !== -1} title={water ? 'Закрыть кран воды' : 'Открыть кран воды'}
            aria-label={water ? 'Закрыть кран воды' : 'Открыть кран воды'} aria-pressed={water}><Droplets size={19} /></button>
          <button className="secondary distillation-device" style={at([205, 307])} type="button" onClick={heat}
            disabled={phase !== -1} title="Включить нагрев" aria-label="Включить нагрев"><Flame size={19} /></button>
        </div>
        </WorkbenchViewport><EquipmentNotes items={[
          { name: 'Кран воды', description: 'Включает поток воды по рубашке холодильника. Поток отводит тепло от пара.' },
          { name: 'Нагреватель', description: 'Нагревает пробу в колбе Вюрца, чтобы образовался пар.' },
        ]} />
      </div>
      <div className="trainer-side">
        <h2>Полка оборудования</h2>
        <p>Перетащите посуду на метки на схеме. Затем откройте кран и включите нагрев значками на установке.</p>
        <div className="trainer-parts distillation-tray">{(Object.keys(distillationParts) as Part[]).map(part =>
          <div className="distillation-part" key={part}>
          <button className="secondary" {...draggablePart(part)} disabled={phase !== -1 || Object.values(installed).includes(part)}
            onPointerDown={event => startTouch(event, part)} onPointerMove={moveTouch}
            onPointerUp={endTouch} onPointerCancel={endTouch} onLostPointerCapture={endTouch}
            aria-pressed={selected === part} onClick={event => {
              if (suppressClick.current && event.detail) { suppressClick.current = false; return }
              setSelected(selected === part ? undefined : part)
            }}><PartImage part={part} /><span>{distillationParts[part]}</span></button>
          <EquipmentNote name={distillationParts[part]} description={distillationEquipmentInfo[part]} compact />
          </div>)}
        </div>
        <label className="trainer-meter">Сборка {Object.keys(installed).length} из {distillationSlots.length}<progress value={Object.keys(installed).length} max={distillationSlots.length} /></label>
        <div className="practice-actions">
          <button className="secondary" onClick={check} disabled={phase !== -1}>Проверить сборку</button>
        </div>
        <p className="trainer-feedback" role="status">{complete ? 'Дистиллят собран. Пар охладился во внутренней трубке и стёк в открытый приёмник. Охлаждающая вода проходила отдельно по рубашке.' : phase >= 0 ? distillationPhases[phase] : feedback}</p>
        <ExperimentJournal entries={distillationPhases.slice(0, phase + 1)} />
      </div>
    </div>
    {drag && <div className="distillation-drag-preview" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PartImage part={drag.part} /></div>}
    <TrainerOptions onReset={reset} hint="Начните с колбы с боковым отводом. Термометр измеряет температуру пара у отвода. Вода входит через нижний штуцер и выходит через верхний." />
    <p className="trainer-source">{equipmentSources} В симуляции показан принцип процесса на водной пробе.</p>
  </>
}

