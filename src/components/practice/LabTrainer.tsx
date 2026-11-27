import { useCallback, useState } from 'react'
import { labPractices, type PracticeId } from '../../data/labPractices'
import { DistillationPractice } from './DistillationPractice'
import { Practice } from './Practice'
import { StreakPractice } from './StreakPractice'
import { PracticeNoticeProvider } from './PracticeNotice'
import { labEquipment } from '../../data/labEquipment'
import { TitrationPractice } from './titration/TitrationPractice'
import { MicroscopyPractice } from './microscopy/MicroscopyPractice'
import './trainer.css'

const progressKey = 'interactive-lab:completed-practices'
const trainers = {
  distillation: { component: DistillationPractice, image: '/images/liebig-condenser.svg' },
  streak: { component: StreakPractice, image: labEquipment.find(item => item.id === 'petri-dish')!.image },
  titration: { component: TitrationPractice, image: '/images/schematic/burette.svg' },
  microscopy: { component: MicroscopyPractice, image: '/images/schematic/microscope-slide.svg' },
} satisfies Record<PracticeId, { component: typeof DistillationPractice; image: string }>

function readCompleted(): PracticeId[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(progressKey) ?? '[]')
    return Array.isArray(stored) ? labPractices.map(item => item.id).filter(id => stored.includes(id)) : []
  } catch {
    return []
  }
}

export function LabTrainer({ onExit }: { onExit: () => void }) {
  const [selected, setSelected] = useState<PracticeId | 'short'>()
  const [completed, setCompleted] = useState(readCompleted)
  const finish = useCallback(() => {
    if (!selected || selected === 'short' || completed.includes(selected)) return
    const next = [...completed, selected]
    setCompleted(next)
    try { localStorage.setItem(progressKey, JSON.stringify(next)) } catch { /* Storage may be blocked. */ }
  }, [selected, completed])
  const lesson = labPractices.find(item => item.id === selected)
  const Trainer = lesson && trainers[lesson.id].component

  return <PracticeNoticeProvider key={selected}><section className="trainer">
    <div className="trainer-nav">
      {selected && <button className="secondary" onClick={() => setSelected(undefined)}>Выбрать практику</button>}
      <button className="secondary" onClick={onExit}>Вернуться в лабораторию</button>
    </div>
    {selected === 'short' ? <Practice /> : lesson && Trainer ? <>
      <header className="trainer-intro"><h1>{lesson.title}</h1><p>{lesson.task}</p><p><strong>Цель.</strong> {lesson.goal}</p></header>
      <Trainer onComplete={finish} />
    </> : <>
      <header className="trainer-intro"><h1>Лабораторная практика</h1><p>Выполнено {completed.length} из {labPractices.length}</p></header>
      <div className="trainer-menu">
        {labPractices.map(item => <article key={item.id}>
          <img src={trainers[item.id].image} alt="" />
          <h2>{item.title}</h2><p>{item.task}</p>
          <button className="primary" onClick={() => setSelected(item.id)}>{completed.includes(item.id) ? 'Повторить практику' : 'Открыть практику'}<span className="sr-only"> — {item.title}</span></button>
          {completed.includes(item.id) && <span className="trainer-complete">✓ Выполнено</span>}
        </article>)}
      </div>
      <button className="secondary" onClick={() => setSelected('short')}>Короткие упражнения</button>
    </>}
  </section></PracticeNoticeProvider>
}

