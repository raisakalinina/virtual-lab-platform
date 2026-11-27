import { useEffect, useState } from 'react'
import { ExperimentTools } from './ExperimentTools'
import { MobileGuide } from './bench/MobileGuide'
import { usePracticeNotice } from './PracticeNotice'
import { EquipmentNotes, ExperimentJournal } from './EquipmentNote'
import { funnelEquipmentInfo } from '../../data/practiceEquipmentInfo'

const lowerVolume = 60
const upperVolume = 40
const totalVolume = lowerVolume + upperVolume
const flowPerSecond = 10
const allowedRemainder = 5
type Attempt = { status: 'ready' | 'running' | 'finished'; drained: number }

export function FunnelExperiment() {
  const notify = usePracticeNotice()
  const [attempt, setAttempt] = useState<Attempt>({ status: 'ready', drained: 0 })

  useEffect(() => {
    if (attempt.status !== 'running') return
    const start = performance.now()
    let frame = 0

    function drain(now: number) {
      const drained = Math.min(totalVolume, Math.max(0, now - start) * flowPerSecond / 1000)
      setAttempt(current => current.status === 'running'
        ? { status: drained >= totalVolume ? 'finished' : 'running', drained }
        : current)
      if (drained < totalVolume) frame = requestAnimationFrame(drain)
    }

    frame = requestAnimationFrame(drain)
    return () => cancelAnimationFrame(frame)
  }, [attempt.status])

  const { drained, status } = attempt
  const lowerRemaining = Math.max(0, lowerVolume - drained)
  const upperRemaining = upperVolume - Math.max(0, drained - lowerVolume)
  const lowerCollected = lowerVolume - lowerRemaining
  const upperCollected = upperVolume - upperRemaining
  const running = status === 'running'
  const finished = status === 'finished'
  const success = finished && upperCollected === 0 && lowerRemaining <= allowedRemainder
  const result = !finished ? '' : success ? 'Нижний слой собран отдельно: кран закрыли до того, как верхний слой дошёл до носика.'
    : upperCollected > 0 ? 'В стакан попала часть верхнего слоя. Кран закрыли после того, как граница слоёв прошла через носик.'
      : 'В воронке осталось больше 5 мл нижнего слоя. Кран закрыли слишком рано.'
  useEffect(() => { notify(result, 'result') }, [result, notify])
  const interfaceY = 224 - lowerRemaining * 1.65
  const surfaceY = interfaceY - upperRemaining * 1.65
  const collectorY = 388 - lowerCollected * .65

  function toggleValve() {
    setAttempt(current => {
      if (current.status === 'ready') return { status: 'running', drained: 0 }
      if (current.status === 'running') return { ...current, status: 'finished' }
      return current
    })
  }

  return <><MobileGuide>Откройте кран. Закройте его, когда граница слоёв подойдёт к носику.</MobileGuide><div className="practice-workbench">
    <figure className="practice-stage">
      <svg viewBox="0 0 440 420" role="img" aria-labelledby="funnel-visual-title">
        <title id="funnel-visual-title">Делительная воронка с бирюзовым нижним и жёлтым верхним слоем</title>
        <defs><clipPath id="funnel-interior">
          <path d="M204 37h32v18c0 16 52 32 52 55 0 48-36 76-62 105l-2 21h-8l-2-21c-26-29-62-57-62-105 0-23 52-39 52-55Z" />
        </clipPath></defs>
        <path d="M110 78v270M78 349h65m-32-217h44" className="practice-stand" />
        <path d="M204 37h32v18c0 16 52 32 52 55 0 48-36 76-62 105l-2 21h-8l-2-21c-26-29-62-57-62-105 0-23 52-39 52-55Z" className="practice-glass" />
        <g clipPath="url(#funnel-interior)">
          <rect x="150" y={surfaceY} width="140" height={upperRemaining * 1.65} fill="#e7b55f" />
          <rect x="150" y={interfaceY} width="140" height={lowerRemaining * 1.65} fill="#43cdba" />
          <path d={`M150 ${interfaceY}h140`} stroke="#f2ffff" strokeWidth="2" opacity={lowerRemaining && upperRemaining ? .85 : 0} />
        </g>
        <path d="M204 37h32m-66 73q-8 26 10 53m40 64v48" className="practice-glass-outline" />
        <path d={running ? 'M220 233v33' : 'M197 249h46'} stroke="#f0ca87" strokeWidth="9" strokeLinecap="round" />
        <circle cx="220" cy="249" r="6" fill="#fff0cc" />
        <path d="M182 318v72h76v-72m-82 0h88" className="practice-glass" />
        <rect x="185" y={collectorY} width="70" height={lowerCollected * .65} fill="#43cdba" />
        <rect x="185" y={collectorY - upperCollected * .65} width="70" height={upperCollected * .65} fill="#e7b55f" />
        {running && <path d="M220 278v40" className="practice-stream" stroke={lowerRemaining > 0 ? '#66f0de' : '#f7ca70'} />}
        <path d="M240 339h15m-11 16h11m-15 16h15" className="practice-glass-outline" />
      </svg>
      <EquipmentNotes items={funnelEquipmentInfo} />
      <figcaption className="practice-key">
        <span><i style={{ background: '#43cdba' }} /> Нижний слой</span>
        <span><i style={{ background: '#e7b55f' }} /> Верхний слой</span>
      </figcaption>
    </figure>
    <div className="practice-controls">
      <h2>Поймайте границу слоёв</h2>
      <p>Слейте нижний слой в стакан и закройте кран до того, как туда попадёт верхний.</p>
      <div className="practice-readout">
        <span>Нижний слой в стакане</span><strong>{Math.floor(lowerCollected)} мл</strong>
      </div>
      <div className="practice-actions">
        <button className="primary" onClick={toggleValve} disabled={finished}>
          {running ? 'Закрыть кран' : finished ? 'Кран закрыт' : 'Открыть кран'}
        </button>
      </div>
      <p className="practice-feedback" data-success={success} role="status">
        {success && 'Получилось! Нижний слой собран, верхний остался в воронке.'}
      </p>
      <ExperimentJournal entries={status === 'ready' ? [] : [
        'Кран открыт. Более плотный нижний слой начал стекать в стакан.',
        ...(finished ? [result] : []),
      ]} />
      <ExperimentTools hint="Попробуйте закрыть кран, когда в стакане будет от 55 до 60 мл нижнего слоя и граница приблизится к носику." reset={() => setAttempt({ status: 'ready', drained: 0 })} />
    </div>
  </div></>
}

