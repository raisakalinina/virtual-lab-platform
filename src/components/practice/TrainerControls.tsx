import type { DragEvent, ReactNode } from 'react'

export function draggablePart(id: string) {
  return {
    draggable: true,
    onDragStart(event: DragEvent<HTMLButtonElement>) {
      event.dataTransfer.setData('text/plain', id)
      event.dataTransfer.effectAllowed = 'move'
    },
  }
}

export function DropZone({ onPlace, children, active, done, dragId }: {
  onPlace: (id?: string) => void; children: ReactNode; active?: boolean; done?: boolean; dragId?: string
}) {
  return <button type="button" className="trainer-target" data-active={active} data-done={done}
    {...(dragId ? draggablePart(dragId) : {})}
    onClick={() => onPlace()}
    onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'move' }}
    onDrop={event => { event.preventDefault(); onPlace(event.dataTransfer.getData('text/plain')) }}>
    {children}
  </button>
}

export function TrainerOptions({ hint, onReset }: { hint: string; onReset: () => void }) {
  return <div className="trainer-options">
    <details className="practice-hint"><summary>Подсказка</summary><p>{hint}</p></details>
    <button className="secondary" onClick={onReset}>Начать заново</button>
  </div>
}

