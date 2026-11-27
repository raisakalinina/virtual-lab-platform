import type { ReactNode } from 'react'

export function MobileGuide({ children }: { children: ReactNode }) {
  return <aside className="mobile-practice-guide" aria-label="Текущая подсказка"><strong className="practice-guide-label">Подсказка</strong>{children}</aside>
}
