import { useState } from 'react'
import { FlaskConical, Scale } from 'lucide-react'
import { FunnelExperiment } from './FunnelExperiment'
import { WeighingExperiment } from './WeighingExperiment'
import { PracticeNoticeProvider } from './PracticeNotice'
import './practice.css'

export function Practice() {
  const [experiment, setExperiment] = useState<'funnel' | 'weighing'>('funnel')

  return <section className="practice" aria-label="Самостоятельная практика">
    <div className="practice-heading">
      <h1>Практика в лаборатории</h1>
      <div className="practice-switch" role="group" aria-label="Выбор опыта">
        <button className="secondary" aria-pressed={experiment === 'funnel'} onClick={() => setExperiment('funnel')}>
          <FlaskConical size={18} aria-hidden="true" /> Разделение слоёв
        </button>
        <button className="secondary" aria-pressed={experiment === 'weighing'} onClick={() => setExperiment('weighing')}>
          <Scale size={18} aria-hidden="true" /> Взвешивание пробы
        </button>
      </div>
    </div>
    <PracticeNoticeProvider key={experiment}>
      {experiment === 'funnel' ? <FunnelExperiment /> : <WeighingExperiment />}
    </PracticeNoticeProvider>
  </section>
}


