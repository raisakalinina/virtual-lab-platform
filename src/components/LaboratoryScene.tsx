import type { CSSProperties } from 'react'
import { Plus } from 'lucide-react'
import type { LabEquipment } from '../data/labEquipment'

const equipmentAccents = [
  { color: '#79f3de', hue: '-12deg' },
  { color: '#ffd27d', hue: '-155deg' },
  { color: '#b5aaff', hue: '76deg' },
  { color: '#80d8ff', hue: '24deg' },
  { color: '#ffa9c0', hue: '145deg' },
  { color: '#baf68a', hue: '-63deg' },
  { color: '#ffa982', hue: '-174deg' },
] as const

interface Props {
  items: LabEquipment[]
  selected?: string
  onSelect: (item: LabEquipment, button: HTMLButtonElement) => void
}

export function LaboratoryScene({ items, selected, onSelect }: Props) {
  return <div className="scene" aria-label="Лабораторный стол с посудой">
    {items.map((item, index) => {
      const accent = equipmentAccents[index % equipmentAccents.length]
      const style = {
        left: item.position.x + '%', top: item.position.y + '%', width: item.scale * 9 + '%',
        '--equipment-accent': accent.color, '--equipment-hue': accent.hue,
      } as CSSProperties
      return <button key={item.id} className="equipment"
        style={style}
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

