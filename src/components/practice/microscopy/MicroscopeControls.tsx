import type { MicroscopeSettings } from './MicroscopeViewport'

const axes = [
  { key: 'coarse', label: 'Грубый фокус', min: 0, max: 100 },
  { key: 'fine', label: 'Точный фокус', min: 0, max: 100 },
  { key: 'light', label: 'Яркость', min: 0, max: 100 },
  { key: 'x', label: 'Столик по горизонтали', min: 45, max: 555 },
  { key: 'y', label: 'Столик по вертикали', min: 45, max: 555 },
] as const

export function MicroscopeControls({ settings, onChange }: {
  settings: MicroscopeSettings; onChange: (key: keyof MicroscopeSettings, value: number) => void
}) {
  return <div className="micro-inline-controls">
    <div className="micro-objectives" role="group" aria-label="Общее увеличение микроскопа">
      {[40, 100, 400].map((magnification, index) =>
        <button key={magnification} type="button" className="secondary" aria-pressed={settings.objective === index}
          onClick={() => onChange('objective', index)}>{magnification}×</button>)}
    </div>
    <div className="micro-inline-ranges">
      {axes.map(axis => <label key={axis.key}>
        {axis.label}<input type="range" min={axis.min} max={axis.max} value={settings[axis.key]}
          onChange={event => onChange(axis.key, Number(event.target.value))} />
      </label>)}
    </div>
  </div>
}
