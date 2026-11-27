export const baseMolarity = .100
export const capacity = 50
export const pipetteMark = 25

export interface TitrationState {
  acidMolarity: number
  level: number
  tipAir: number
  pipetteVolume: number
  acidVolume: number
  baseInFlask: number
  indicator: number
  initial: number | null
  final: number | null
  valve: number
  pendingDrop: number
  drops: number
  cloud: number
  mixing: number
  notes: string[]
}

export function newTitration(previous?: number): TitrationState {
  const values = Array.from({ length: 32 }, (_, i) => (.060 + i * .0025)).filter(value => value !== previous)
  return {
    acidMolarity: values[Math.floor(Math.random() * values.length)], level: 0, tipAir: .30,
    pipetteVolume: 0, acidVolume: 0, baseInFlask: 0, indicator: 0, initial: null, final: null,
    valve: 0, pendingDrop: 0, drops: 0, cloud: 0, mixing: 1, notes: [],
  }
}

export const reading = (state: TitrationState) => capacity - state.level
export const molesAcid = (state: TitrationState) => state.acidMolarity * state.acidVolume / 1000
export const molesBase = (state: TitrationState) => baseMolarity * state.baseInFlask / 1000

export function acidity(state: TitrationState) {
  const volume = (state.acidVolume + state.baseInFlask) / 1000
  if (!volume) return 7
  const difference = (molesAcid(state) - molesBase(state)) / volume
  const equilibrium = Math.hypot(difference, 2e-7)
  const hydrogen = difference >= 0 ? (difference + equilibrium) / 2 : 2e-14 / (equilibrium - difference)
  return -Math.log10(hydrogen)
}

export function tint(state: TitrationState) {
  if (!state.indicator) return 0
  const ratio = Math.min(1, Math.max(0, (acidity(state) - 8.2) / 1.8))
  const excess = Math.max(0, state.baseInFlask - state.acidVolume * state.acidMolarity / baseMolarity)
  return ratio * (.26 + .74 * Math.min(1, excess / .6)) * (.32 + .68 * state.mixing)
}

export function flowRate(opening: number) {
  return opening <= 0 ? 0 : .055 + 4.9 * (opening / 100) ** 1.8
}

export function addNote(state: TitrationState, note: string) {
  return state.notes.includes(note) ? state.notes : [...state.notes, note]
}

export function advanceFlow(state: TitrationState, dt: number, target: 'flask' | 'waste' | 'bench'): TitrationState {
  const dropVolume = .05
  const desired = flowRate(state.valve) * dt
  const dripping = state.valve > 0 && state.valve <= 68
  const pending = dripping ? state.pendingDrop + desired : 0
  const drops = Math.floor(pending / dropVolume)
  const amount = Math.min(state.level, dripping ? drops * dropVolume : desired)
  const gas = Math.min(amount, state.tipAir)
  const liquid = amount - gas
  const inFlask = target === 'flask' ? liquid : 0
  let stateNotes = state.notes
  if (amount > 0 && target === 'flask') {
    if (gas > 0) stateNotes = addNote({ ...state, notes: stateNotes }, 'Воздух в наконечнике увеличил расход по шкале без такого же прироста объёма в колбе.')
    if (state.initial === null) stateNotes = addNote({ ...state, notes: stateNotes }, 'Щёлочь попала в колбу до записи начального показания.')
    if (!state.indicator) stateNotes = addNote({ ...state, notes: stateNotes }, 'Без индикатора цвет не показывает конечную точку.')
    if (state.valve > 60) stateNotes = addNote({ ...state, notes: stateNotes }, 'Быстрое добавление усложняет остановку у конечной точки.')
  }
  if (liquid > 0 && target !== 'flask' && state.initial !== null) {
    stateNotes = addNote({ ...state, notes: stateNotes }, 'После записи начального показания часть щёлочи попала мимо исследуемого раствора.')
  }
  const cloud = inFlask && state.indicator
    ? Math.min(1, state.cloud + inFlask * 6)
    : Math.max(0, state.cloud - dt * (acidity(state) < 6 ? 1.45 : .42))
  return {
    ...state, level: state.level - amount, tipAir: state.tipAir - gas, baseInFlask: state.baseInFlask + inFlask,
    pendingDrop: dripping ? pending - drops * dropVolume : 0,
    drops: state.drops + (liquid > 0 ? drops : 0),
    mixing: Math.max(0, state.mixing - inFlask * .85), cloud, notes: stateNotes,
  }
}

export const decimal = (value: number, digits = 2) =>
  value.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits })

