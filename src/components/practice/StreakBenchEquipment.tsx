export const tubeNote = {
  name: 'Пробирка с бактериальной культурой',
  description: 'Узкий сосуд для небольшого учебного образца. Нажмите на крышку пробирки, чтобы снять её или вернуть на горлышко.',
} as const

export function StreakBenchEquipment({ open, rimSeen, loopSelected, onToggleCap, onInspectRim }: {
  open: boolean; rimSeen: boolean; loopSelected: boolean
  onToggleCap: () => void; onInspectRim: () => void
}) {
  return <g transform="translate(432 84)">
    <g>
      <path d="M-16-19h32v80c0 27-32 27-32 0Z" fill="url(#optical-glass)" stroke="#c7edf0" strokeWidth="2" />
      <ellipse cy="-19" rx="16" ry="4" fill="#1e3948" stroke="#c7edf0" strokeWidth="2" />
      <path d="M-13 41h26v21c0 22-26 22-26 0Z" fill="#c4c7b5" opacity=".3" />
      <rect x="-12" y="8" width="24" height="17" rx="3" fill="#d5e5da" />
      <path d="M-8 14H8m-16 5H5" stroke="#47656a" strokeWidth="1.3" />
      <path d="M-34 51h68v8h-68zm0 35h68v9h-68zm3-27v27m62-27v27" fill="#345e70" stroke="#98bfca" strokeWidth="2" />
      <text y="113" textAnchor="middle" fill="#d6ebef" fontSize="13" pointerEvents="none">
        <tspan x="0">Пробирка</tspan> <tspan x="0" dy="16">с бактериальной</tspan> <tspan x="0" dy="16">культурой</tspan>
      </text>
    </g>
    {open && <g className="streak-tube-rim" data-active={loopSelected} role="button" tabIndex={0}
      aria-label="Осмотреть горлышко пробирки" onClick={onInspectRim} onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onInspectRim() }
      }}>
      <title>Осмотреть горлышко пробирки</title>
      <ellipse cy="-19" rx="22" ry="12" fill="transparent" />
      <ellipse cy="-19" rx="17" ry="5" fill="none" stroke={rimSeen ? '#91efdb' : '#c7edf0'} strokeWidth="2" />
    </g>}
    {rimSeen && <text x="0" y="-38" textAnchor="middle" fill="#91efdb" fontSize="12" pointerEvents="none">Взято</text>}
    <g className="streak-tube-cap" transform={open ? 'translate(56 48)' : undefined}
      role="button" tabIndex={0} aria-label={open ? 'Вернуть пробку' : 'Снять пробку'}
      aria-pressed={open} onClick={onToggleCap} onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onToggleCap() }
      }}>
      <rect x="-23" y="-34" width="46" height="36" rx="6" fill="transparent" />
      <rect x="-19" y="-25" width="38" height="14" rx="4" fill="#7899a9" stroke="#c7edf0" />
    </g>
  </g>
}
