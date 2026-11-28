import { WeighingExperiment } from './WeighingExperiment'
import { PracticeNoticeProvider } from './PracticeNotice'
import './practice.css'

export function Practice() {
  return <section className="practice" aria-label="Самостоятельная практика">
    <div className="practice-heading">
      <h1>Практика в лаборатории</h1>
    </div>
    <PracticeNoticeProvider>
      <WeighingExperiment />
    </PracticeNoticeProvider>
  </section>
}


