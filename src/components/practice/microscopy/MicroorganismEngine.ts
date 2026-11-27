export const species = {
  paramecium: { name: 'Инфузория-туфелька', group: 'Инфузории', traits: 'Вытянутое тело с ресничками по краю. Внутри заметны ядро и вакуоли.', motion: 'Реснички согласованно бьются, поэтому клетка скользит и поворачивается.' },
  euglena: { name: 'Эвглена зелёная', group: 'Жгутиковые', traits: 'Веретеновидная клетка с зелёными хлоропластами и красноватым глазком.', motion: 'Двигается за счёт жгутика, меняя направление и поворачиваясь вокруг оси.' },
  amoeba: { name: 'Амёба', group: 'Амёбоидные', traits: 'Контур клетки постоянно меняется. Внутри видны зернистая цитоплазма и вакуоли.', motion: 'Медленно перемещается, образуя ложноножки.' },
} as const
export type Species = keyof typeof species
export type Organism = { id: string; species: Species; x: number; y: number; speed: number; angle: number; seed: number; size: number }
export type Environment = { organisms: Organism[]; debris: { x: number; y: number; size: number }[] }

export function createSamples(): Environment[] {
  const speciesIds = Object.keys(species) as Species[]
  const common = [...speciesIds]
  for (let i = common.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[common[i], common[j]] = [common[j], common[i]]
  }
  return common.map((dominant, index) => {
    const secondary = common[(index + 1) % 3]
    const count = 7 + Math.floor(Math.random() * 5)
    const organisms = Array.from({ length: count }, (_, i) => {
      const kind = i < 4 ? dominant : i < count - 1 ? secondary : Math.random() < .5 ? dominant : common[(index + 2) % 3]
      return { id: index + '-' + i, species: kind,
        x: i < 2 ? 190 + i * 100 : 30 + Math.random() * 540, y: i < 2 ? 235 + i * 80 : 30 + Math.random() * 540,
        speed: kind === 'amoeba' ? 3 + Math.random() * 4 : kind === 'euglena' ? 16 + Math.random() * 18 : 10 + Math.random() * 12,
        angle: Math.random() * 360, seed: Math.random() * 4, size: .75 + Math.random() * .5 }
    })
    return { organisms, debris: Array.from({ length: 42 }, () => ({ x: Math.random() * 600, y: Math.random() * 600, size: 1 + Math.random() * 4 })) }
  })
}

const wrap = (value: number) => ((value % 600) + 600) % 600

export function location(o: Organism, time: number) {
  const heading = o.angle * Math.PI / 180
  const curve = time * .52 + o.seed
  return {
    x: wrap(o.x + Math.cos(heading) * o.speed * time + 21 * Math.sin(curve)),
    y: wrap(o.y + Math.sin(heading) * o.speed * time + 14 * Math.cos(curve * 1.2)),
    heading: o.angle + Math.sin(curve) * 28,
  }
}

