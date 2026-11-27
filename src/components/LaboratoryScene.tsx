import { Plus } from 'lucide-react'
import type { LabEquipment } from '../data/labEquipment'

interface Props {
  items: LabEquipment[]
  selected?: string
  onSelect: (item: LabEquipment, button: HTMLButtonElement) => void
}

export function LaboratoryScene({ items, selected, onSelect }: Props) {
  return <div className="scene" aria-label="Лабораторный стол с посудой">
    {items.map(item => {
      return <button key={item.id} className="equipment"
        style={{ left: item.position.x + '%', top: item.position.y + '%', width: item.scale * 9 + '%' }}
        aria-label={item.name}
        aria-expanded={selected === item.id}
        onClick={event => onSelect(item, event.currentTarget)}>
        <span className="equipment-image"><img src={item.image} alt="" draggable={false} /></span>
        <span className="equipment-marker" aria-hidden="true"><Plus /></span>
        <span className="equipment-tooltip">{item.name}</span>
        <span className="equipment-mobile-label">{item.name}</span>
      </button>
    })}
  </div>
}

