import { Palette } from 'lucide-react'

export const themes = [
  { id: 'classic', label: 'Классическая' },
  { id: 'lilac', label: 'Сиреневая' },
  { id: 'emerald', label: 'Изумрудная' },
] as const

export type Theme = typeof themes[number]['id']
export const themeKey = 'interactive-lab:theme'

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeKey)
    return themes.find(theme => theme.id === saved)?.id ?? 'classic'
  } catch {
    return 'classic'
  }
}

export function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  return <label className="theme-picker">
    <Palette size={18} aria-hidden="true" />
    <span>Тема</span>
    <select value={theme} onChange={event => {
      const selected = themes.find(item => item.id === event.target.value)
      if (selected) onChange(selected.id)
    }}>
      {themes.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select>
  </label>
}
