import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ExperimentTools } from './ExperimentTools'
import { MobileGuide } from './bench/MobileGuide'
import { usePracticeNotice } from './PracticeNotice'
import { EquipmentNotes, ExperimentJournal } from './EquipmentNote'
import { weighingEquipmentInfo } from '../../data/practiceEquipmentInfo'

const containerMass = 24.36
const sampleMass = 3.58
const shelf = { x: 100, y: 214 }
const pan = { x: 257, y: 110 }

function grams(mass: number) {
  return mass.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' г'
}

export function WeighingExperiment() {
  const notify = usePracticeNotice()
  const [placed, setPlaced] = useState(false)
  const [hasSample, setHasSample] = useState(false)
  const [tare, setTare] = useState<'none' | 'container' | 'full'>('none')
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null)
  const drag = useRef<{ pointerId: number; x: number; y: number } | null>(null)
  const gross = placed ? containerMass + (hasSample ? sampleMass : 0) : 0
  const mass = gross - (tare === 'container' ? containerMass : tare === 'full' ? gross : 0)
  const success = hasSample && tare === 'container'
  const error = tare === 'full' ? 'Весы обнулили бюкс вместе с пробой. Начните заново и нажмите «Тара» с пустым бюксом.'
    : hasSample && !success ? 'Весы показывают суммарную массу. Попробуйте обнулить их с пустым бюксом.' : ''
  useEffect(() => {
    if (success) notify('Масса пробы — ' + grams(sampleMass) + '. Весы были обнулены с пустым бюксом, поэтому его масса не вошла в показание.', 'result')
    else notify(error, tare === 'full' ? 'result' : 'error')
  }, [error, notify, success, tare])
  const bottle = placed ? pan : { x: shelf.x + (offset?.x ?? 0), y: shelf.y + (offset?.y ?? 0) }

  function point(event: PointerEvent<SVGGElement>) {
    const matrix = event.currentTarget.ownerSVGElement!.getScreenCTM()
    return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  }

  function beginDrag(event: PointerEvent<SVGGElement>) {
    if (placed || !event.isPrimary || event.button !== 0) return
    const origin = point(event)
    if (!origin) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointerId: event.pointerId, x: origin.x, y: origin.y }
    setOffset({ x: 0, y: 0 })
  }

  function moveDrag(event: PointerEvent<SVGGElement>) {
    const origin = drag.current
    if (!origin || origin.pointerId !== event.pointerId) return
    const current = point(event)
    if (current) setOffset({ x: current.x - origin.x, y: current.y - origin.y })
  }

  function endDrag(event: PointerEvent<SVGGElement>) {
    const origin = drag.current
    if (!origin || origin.pointerId !== event.pointerId) return
    const current = event.type === 'pointerup' ? point(event) : null
    if (current && Math.abs(shelf.x + current.x - origin.x - pan.x) < 66
        && Math.abs(shelf.y + current.y - origin.y - pan.y) < 58) setPlaced(true)
    drag.current = null
    setOffset(null)
  }

  function reset() {
    setPlaced(false)
    setHasSample(false)
    setTare('none')
    drag.current = null
    setOffset(null)
  }

  return <><MobileGuide>Поставьте пустой бюкс на весы, обнулите показание и добавьте пробу.</MobileGuide><div className="practice-workbench">
    <figure className="practice-stage weighing-stage">
      <div className="scale-display"><span>Показание весов</span><strong>{grams(mass)}</strong></div>
      <svg viewBox="0 0 440 315" role="img" aria-labelledby="scale-visual-title">
        <title id="scale-visual-title">{placed ? 'Бюкс на чаше весов' : 'Бюкс рядом с весами'}</title>
        <path d="M60 275h320" stroke="#41616b" strokeWidth="2" />
        <path d="M201 164h112l12 17H189Z" fill="#7596a2" stroke="#aac8d0" strokeWidth="2" />
        <path d="M221 182h72v23h-72z" fill="#3c5c6c" />
        <path d="M195 198h124l35 61H160Z" fill="#234557" stroke="#789daa" strokeWidth="3" />
        <rect x="160" y="250" width="194" height="24" rx="8" fill="#436678" stroke="#789daa" strokeWidth="3" />
        <path d="M202 218h111v23H202z" fill="#122a38" stroke="#507685" strokeWidth="2" />
        <circle cx="328" cy="229" r="4" fill="#91efdb" />
        <g className="practice-bottle" transform={`translate(${bottle.x} ${bottle.y})`}
          data-draggable={!placed} data-dragging={offset !== null}
          onPointerDown={beginDrag} onPointerMove={moveDrag}
          onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
          <path d="M-36 0h72v43c0 14-72 14-72 0Z" className="practice-glass" />
          {hasSample && <path d="M-29 29q29-7 58 0v13c-7 9-51 9-58 0Z" fill="#e7b55f" />}
          <path d="M-40-9h80V3c0 12-80 12-80 0Z" className="practice-glass" />
          <ellipse cy="-9" rx="40" ry="9" className="practice-glass" />
        </g>
      </svg>
      <EquipmentNotes items={weighingEquipmentInfo} />
      <figcaption className="practice-key">{placed ? 'Бюкс на весах' : 'Перетащите бюкс на чашу весов'}</figcaption>
    </figure>
    <div className="practice-controls">
      <h2>Узнайте массу пробы</h2>
      <p>Поставьте бюкс на весы и получите массу образца без учёта массы посуды.</p>
      <div className="practice-actions">
        <button className="secondary" disabled={placed} onClick={() => setPlaced(true)}>Поставить бюкс</button>
        <button className="secondary" disabled={!placed || tare !== 'none'} onClick={() => setTare(hasSample ? 'full' : 'container')}>Тара</button>
        <button className="primary" disabled={!placed || hasSample} onClick={() => setHasSample(true)}>Добавить пробу</button>
      </div>
      <div className="practice-feedback" data-success={success} role="status">
        {success ? 'Получилось! После тарирования весы показывают только массу пробы: ' + grams(sampleMass) + '.'
          : error ? '' : tare === 'container' ? 'Весы обнулены с пустым бюксом. Теперь добавьте пробу.'
            : placed ? 'Пустой бюкс на весах.' : ''}
      </div>
      <ExperimentJournal entries={[
        ...(placed ? ['Пустой бюкс поставлен на весы.'] : []),
        ...(tare === 'container' ? ['Весы обнулены с пустым бюксом.'] : []),
        ...(hasSample ? ['Проба добавлена в бюкс.'] : []),
        ...(tare === 'full' ? ['Весы обнулены вместе с пробой.'] : []),
      ]} />
      <ExperimentTools hint="Кнопка «Тара» обнуляет текущее показание. Нажмите её в тот момент, когда на весах стоит только пустой бюкс." reset={reset} />
    </div>
  </div></>
}

