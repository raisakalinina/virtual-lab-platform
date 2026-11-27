import { Lightbulb, RotateCcw } from 'lucide-react'

export function ExperimentTools({ hint, reset }: { hint: string; reset: () => void }) {
  return <>
    <details className="practice-hint">
      <summary><Lightbulb size={17} aria-hidden="true" /> Показать подсказку</summary>
      <p>{hint}</p>
    </details>
    <button className="secondary" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Попробовать снова</button>
  </>
}
