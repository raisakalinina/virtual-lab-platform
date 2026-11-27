export type Point = { x: number; y: number }
export type Sector = 1 | 2 | 3
export type Stroke = { sector: Sector; points: Point[] }
export type Phase = 'bench' | 'inside' | 'running' | 'ready' | 'inspect'
export type Tool = 'lid' | 'loop' | 'dish'
export const center = { x: 225, y: 222 }
export const lidRest = { x: 90, y: 74 }
export const loopRest = { x: 462, y: 306 }
export const chamber = { x: 675, y: 208 }
export const duration = 16000
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const onAgar = (p: Point) => distance(p, center) <= 117

export interface Spot extends Point { radius: number; edge: number; tone: number; angle: number }

export function sectorAt(point: Point): Sector {
  const angle = Math.atan2(point.y - center.y, point.x - center.x)
  return angle < -Math.PI / 3 ? 1 : angle > Math.PI / 3 ? 3 : 2
}

export function appendStrokePoint(strokes: Stroke[], point: Point, previous?: Point) {
  if (!onAgar(point)) return
  const continuous = previous && onAgar(previous)
  const steps = continuous ? Math.max(1, Math.ceil(distance(previous, point) / 2)) : 1
  for (let i = 1; i <= steps; i++) {
    const sample = continuous
      ? { x: previous.x + (point.x - previous.x) * i / steps, y: previous.y + (point.y - previous.y) * i / steps }
      : point
    const sector = sectorAt(sample)
    const last = strokes.at(-1)
    if (last?.sector === sector && (continuous || i > 1)) last.points.push(sample)
    else strokes.push({ sector, points: [sample] })
  }
}

export function createSyntheticColonies(strokes: Stroke[], random = Math.random): Spot[] {
  const anchors = new Map<string, Point>()
  for (const stroke of strokes) {
    for (let index = 1; index < stroke.points.length; index++) {
      const start = stroke.points[index - 1], end = stroke.points[index]
      const length = distance(start, end)
      if (length < .25) continue
      const steps = Math.max(1, Math.ceil(length / 13))
      for (let step = 0; step <= steps; step++) {
        const point = { x: start.x + (end.x - start.x) * step / steps, y: start.y + (end.y - start.y) * step / steps }
        if (onAgar(point)) anchors.set(Math.round(point.x / 12) + ',' + Math.round(point.y / 12), point)
      }
    }
  }
  return [...anchors.values()].map(anchor => {
    const angle = random() * 2 * Math.PI
    const offset = random() * 7
    const candidate = { x: anchor.x + Math.cos(angle) * offset, y: anchor.y + Math.sin(angle) * offset }
    return {
      ...(onAgar(candidate) ? candidate : anchor),
      radius: 2 + random() * 4,
      edge: .68 + random() * .32,
      tone: random(),
      angle: random() * 180,
    }
  })
}
