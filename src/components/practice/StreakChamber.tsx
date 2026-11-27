import type { Phase } from './streakModel'

export function Incubator({ open, phase, progress, onToggle }: {
  open: boolean; phase: Phase; progress: number; onToggle: () => void
}) {
  const running = phase === 'running'
  const finished = phase === 'ready' || phase === 'inspect'
  const display = running ? 'ВЫДЕРЖКА' : finished ? 'ГОТОВО' : 'ТЕРМОСТАТ'
  const caption = running ? `ВЫПОЛНЕНО ${progress}% · ОСТАЛОСЬ ${100 - progress}%`
    : finished ? 'ЦИКЛ ЗАВЕРШЁН' : 'ОЖИДАНИЕ ЗАПУСКА'

  return <g className="optical-chamber" data-running={running}>
    <rect x="567" y="80" width="222" height="264" rx="17" fill="#263d4d" stroke="#7597a5" strokeWidth="3" />
    <rect x="583" y="94" width="190" height="48" rx="8" fill="#0d232e" stroke="#587d8a" />
    <text x="678" y="123" textAnchor="middle" fill={finished ? '#fff3b3' : '#9af6dc'} fontSize="17"
      fontFamily="ui-monospace, monospace">{display}</text>
    <text x="678" y="151" textAnchor="middle" fill="#b2d8dc" fontSize="9">{caption}</text>
    <rect x="584" y="158" width="188" height="170" rx="9" fill="#0d202c" stroke="#6e95a3" />
    <path d="M596 200h164m-164 60h164m-164 49h164" stroke="#7898a1" strokeWidth="3" opacity=".55" />
    {open && <path d="M590 169 560 183v127l30 17z" fill="#6491a15e" stroke="#b4d5da" strokeWidth="3" />}
    <rect x={open ? 550 : 590} y="163" width={open ? 43 : 176} height="159" rx="8"
      fill={open ? '#5d8c9c55' : 'url(#optical-glass)'} stroke="#8dbac6" strokeWidth="2" />
    <g className="optical-door" role="button" tabIndex={0} aria-label={open ? 'Закрыть дверцу' : 'Открыть дверцу'}
      aria-expanded={open} onClick={onToggle} onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onToggle() }
      }}>
      <rect x={open ? 551 : 729} y="205" width="32" height="76" rx="8" fill="transparent" />
      <rect x={open ? 562 : 740} y="220" width="10" height="45" rx="4" fill="#bedde1" />
    </g>
    <text x="676" y="369" textAnchor="middle" fill="#c4e0e5" fontSize="14">Ручка термостата</text>
  </g>
}

