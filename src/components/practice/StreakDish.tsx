import { center, type Point, type Spot, type Stroke } from './streakModel'

const { x, y } = center

export function AgarCanvas({ strokes, spots }: {
  strokes: Stroke[]; spots: Spot[] | undefined
}) {
  return <g clipPath="url(#optical-agar)">
    {spots === undefined ? <>
      <path d={`M${x} ${y}l-120 0m120 0 60-104m-60 104 60 104`} stroke="#fff3cb" strokeOpacity=".35" strokeDasharray="5 6" />
      <g fill="#fff3d0" opacity=".78" fontSize="13" fontWeight="600">
        <text x={x - 38} y={y - 48}>1</text><text x={x + 67} y={y + 5}>2</text><text x={x - 38} y={y + 55}>3</text>
      </g>
      {strokes.map((stroke, i) => <polyline key={i} data-sector={stroke.sector} points={stroke.points.map(p => p.x + ',' + p.y).join(' ')}
        fill="none" stroke="#fff4d1" strokeOpacity=".21"
        strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />)}
    </> : spots.map((spot, index) => <ellipse key={index} className="optical-spot"
      cx={spot.x} cy={spot.y} rx={spot.radius} ry={spot.radius * spot.edge}
      transform={`rotate(${spot.angle} ${spot.x} ${spot.y})`}
      fill={spot.tone > .55 ? 'url(#colony-cream)' : 'url(#colony-amber)'} fillOpacity={.72 + spot.tone * .28}
      stroke="#fff9db65" strokeWidth=".8" pointerEvents="none" />)}
  </g>
}

export function PetriDish({ at, children }: {
  at: Point; children: React.ReactNode
}) {
  return <g transform={`translate(${at.x - x} ${at.y - y})`} data-object="dish" className="optical-dish"
    aria-label="Чашка Петри">
    <ellipse cx={x} cy={y + 11} rx="133" ry="128" fill="#091924" opacity=".65" />
    <circle cx={x} cy={y} r="137" fill="url(#optical-glass)" stroke="#d6f6f6" strokeWidth="2.5" />
    <circle cx={x} cy={y} r="123" fill="url(#optical-amber)" stroke="#fff5cf" strokeOpacity=".6" />
    {children}
    <circle cx={x} cy={y} r="129" fill="none" stroke="#def8ff" strokeOpacity=".55" pointerEvents="none" />
  </g>
}

export function InoculationLoop({ at, selected, contact, highlighted }: {
  at: Point; selected: boolean; contact: boolean; highlighted: boolean
}) {
  return <g transform={`translate(${at.x} ${at.y})`} data-object="loop" data-contact={contact}
    data-selected={selected} data-highlighted={highlighted} className="optical-drag optical-loop" aria-label="Петля" pointerEvents={selected ? 'none' : undefined}>
    {selected && <ellipse className="optical-loop-shadow" cy="4" rx="9" ry="4" fill="#140e0d" />}
    <g className="optical-loop-body">
    <path d="M7-7 77-77" stroke="transparent" strokeWidth="38" />
    <path className="optical-loop-touch-handle" d="M49-49 86-86" stroke="transparent" strokeWidth="94" strokeLinecap="round" />
    <circle className="optical-loop-touch-tip" r="48" fill="transparent" />
    <circle r="15" fill="transparent" />
    <path d="M6-6 78-78" stroke="#bed8de" strokeWidth="4" />
    <path d="m53-53 25-25" stroke="#719baa" strokeWidth="11" strokeLinecap="round" />
    <circle className="optical-loop-ring" r="8" fill="none" stroke={highlighted ? '#91efdb' : '#e8fdff'} strokeWidth="3" />
    </g>
  </g>
}
