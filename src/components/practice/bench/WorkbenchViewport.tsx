import { useRef, useState, type ReactNode } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import './workbenchViewport.css'

export function WorkbenchViewport({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false)
  const view = useRef<HTMLDivElement>(null)
  return <div className="workbench-viewport" data-expanded={expanded}>
    <div className="workbench-mobile-controls">
      <button type="button" className="secondary" aria-expanded={expanded} onClick={() => {
        if (expanded && view.current) view.current.scrollLeft = 0
        setExpanded(value => !value)
      }}>{expanded ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
        {expanded ? 'Весь стол' : 'Увеличить стол'}
      </button>
      {expanded && <div className="workbench-pan" role="group" aria-label="Перемещение по столу">
        <button type="button" className="secondary" aria-label="Прокрутить стол влево" onClick={() => view.current?.scrollBy({ left: -(view.current.clientWidth * .62) })}>←</button>
        <button type="button" className="secondary" aria-label="Прокрутить стол вправо" onClick={() => view.current?.scrollBy({ left: view.current.clientWidth * .62 })}>→</button>
      </div>}
    </div>
    <div className="workbench-window" ref={view}><div className="workbench-content">{children}</div></div>
  </div>
}
