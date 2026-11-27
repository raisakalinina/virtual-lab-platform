import { Info } from 'lucide-react'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

export function EquipmentNote({ name, description, compact = false }: {
  name: string; description: string; compact?: boolean
}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const touch = useRef(false)
  const [position, setPosition] = useState<CSSProperties>()

  function show() {
    if (!trigger.current) return
    const rect = trigger.current.getBoundingClientRect()
    const width = Math.min(300, innerWidth - 24)
    const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, innerWidth - width - 12))
    setPosition({ left, width, ...(rect.top > 145 ? { bottom: innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }) })
  }

  useEffect(() => {
    if (!position) return
    const close = () => setPosition(undefined)
    const outside = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node)) close() }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [position])

  return <>
    <button ref={trigger} type="button" className={compact ? 'equipment-tooltip-trigger distillation-info-button' : 'equipment-tooltip-trigger'}
      aria-label={'Зачем нужен предмет: ' + name} aria-describedby={position ? id : undefined}
      onPointerDown={event => { touch.current = event.pointerType === 'touch' }}
      onPointerEnter={event => { if (event.pointerType !== 'touch') show() }}
      onPointerLeave={event => { if (event.pointerType !== 'touch') setPosition(undefined) }}
      onFocus={() => { if (!touch.current) show() }}
      onBlur={() => setPosition(undefined)}
      onClick={() => { if (touch.current && position) setPosition(undefined); else show() }}
      onKeyDown={event => { if (event.key === 'Escape') setPosition(undefined) }}>
      <Info size={17} aria-hidden="true" />{!compact && <span>{name}</span>}
    </button>
    {position && createPortal(<div id={id} className="practice-equipment-tooltip" role="tooltip" style={position}>
      <strong>{name}</strong><p>{description}</p>
    </div>, document.body)}
  </>
}

export function ExperimentJournal({ entries }: { entries: readonly string[] }) {
  const [open, setOpen] = useState(true)
  return <details className="experiment-journal" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Ход опыта{entries.length > 0 && <span className="journal-count">{entries.length}</span>}</summary>
    {entries.length ? <ol>{entries.map(entry => <li key={entry}>{entry}</li>)}</ol>
      : <p>Здесь будут появляться этапы по мере выполнения опыта.</p>}
  </details>
}

export function EquipmentNotes({ items }: { items: readonly { name: string; description: string }[] }) {
  return <div className="equipment-notes" role="group" aria-label="Роль оборудования в опыте">
    {items.map(item => <EquipmentNote key={item.name} {...item} />)}
  </div>
}

