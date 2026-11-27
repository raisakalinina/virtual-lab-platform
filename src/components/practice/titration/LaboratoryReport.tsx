import { useState } from 'react'
import { baseMolarity, decimal, type TitrationState } from './TitrationEngine'

const fields = [
  ['initial', 'Начальное показание, мл', .16],
  ['final', 'Конечное показание, мл', .16],
  ['used', 'Расход NaOH, мл', .24],
  ['sample', 'Объём HCl, мл', .18],
  ['base', 'Концентрация NaOH, моль/л', .001],
  ['acid', 'Концентрация HCl, моль/л', .002],
] as const

export function LaboratoryReport({ state, onEvaluate }: { state: TitrationState; onEvaluate: (valid: boolean) => void }) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<string[]>([])
  return <form className="titration-report" onSubmit={event => {
    event.preventDefault()
    if (state.initial === null || state.final === null) return
    const used = state.final - state.initial
    const expected = { initial: state.initial, final: state.final, used, sample: state.acidVolume,
      base: baseMolarity, acid: used * baseMolarity / state.acidVolume }
    const wrong = fields.flatMap(([key, label, tolerance]) => {
      const raw = values[key]?.trim().replace(',', '.')
      return raw && /^\d+(?:\.\d+)?$/.test(raw) && Math.abs(Number(raw) - expected[key]) <= tolerance ? [] : [label]
    })
    setErrors(wrong)
    onEvaluate(wrong.length === 0)
  }}>
    <h2>Лабораторный протокол</h2>
    <p>HCl + NaOH → NaCl + H₂O. Для реакции 1:1 выполняется C₁V₁ = C₂V₂. Концентрация NaOH в этом опыте {decimal(baseMolarity, 3)} моль/л.</p>
    <div className="titration-fields">{fields.map(([key, label]) =>
      <label key={key}>{label}<input inputMode="decimal" required value={values[key] ?? ''}
        aria-invalid={errors.includes(label) || undefined}
        onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} /></label>)}
    </div>
    {errors.length > 0 && <p role="status">Перепроверьте поля, выделенные рамкой. Для показаний считывайте нижнюю точку мениска.</p>}
    <button className="primary" type="submit">Проверить протокол</button>
  </form>
}

