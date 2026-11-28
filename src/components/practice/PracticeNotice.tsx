import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { CircleAlert, ClipboardCheck, X } from 'lucide-react'

type NoticeKind = 'error' | 'result' | 'hint'
const NoticeContext = createContext<(message: string, kind?: NoticeKind) => void>(() => {})

export function usePracticeNotice() {
  return useContext(NoticeContext)
}

export function PracticeNoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ message: string; kind: NoticeKind }>()
  const notify = useCallback((message: string, kind: NoticeKind = 'error') => {
    setNotice(message ? { message, kind } : undefined)
  }, [])

  useEffect(() => {
    if (!notice || notice.kind === 'result') return
    const timeout = window.setTimeout(() => setNotice(undefined), 10000)
    return () => clearTimeout(timeout)
  }, [notice])

  return <NoticeContext.Provider value={notify}>
    {children}
    {notice && <div className="practice-notice" data-kind={notice.kind}>
      <div className="practice-notice-message" role={notice.kind === 'error' ? 'alert' : 'status'}>
        {notice.kind !== 'error' ? <ClipboardCheck aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
        <div>{notice.kind === 'result' && <strong>Результат опыта</strong>}{notice.kind === 'hint' && <strong>Следующий шаг</strong>}<span>{notice.message}</span></div>
      </div>
      <button className="icon-button" type="button" aria-label="Закрыть уведомление" onClick={() => notify('')}><X size={19} /></button>
    </div>}
  </NoticeContext.Provider>
}

