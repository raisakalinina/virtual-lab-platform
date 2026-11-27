import { useEffect, useRef, type ReactNode } from 'react'
import { FlaskConical, CircleHelp, Microscope, X } from 'lucide-react'

export function Modal({ help, onClose, onChoose, children }: {
  help: boolean; onClose: () => void; onChoose: (practicing: boolean) => void; children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  function dismiss() {
    const element = dialog.current!
    if (element.dataset.closing) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    element.dataset.closing = 'true'
    const animation = element.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 160, fill: 'forwards' })
    void animation.finished.then(onClose, () => {})
  }

  return <dialog ref={dialog} className={help ? 'modal' : 'modal mode-picker'} aria-labelledby="modal-title" onCancel={event => { event.preventDefault(); if (help) dismiss() }}>
    {help && <button className="icon-button modal-close" aria-label="Закрыть инструкцию" onClick={dismiss}><X /></button>}
    <div className="modal-emblem">{help ? <CircleHelp /> : <FlaskConical />}</div>
    <h2 id="modal-title">{help ? 'Как пользоваться?' : 'Добро пожаловать в интерактивную лабораторию!'}</h2>
    {children}
    {help ? <button className="primary" autoFocus onClick={dismiss}>Понятно</button>
      : <div className="mode-options">
        <button className="mode-option" autoFocus onClick={() => { onChoose(false); dismiss() }}>
          <FlaskConical aria-hidden="true" /><strong>Экскурсия</strong><span>Изучите оборудование, карточки и видеоматериалы.</span>
        </button>
        <button className="mode-option" onClick={() => { onChoose(true); dismiss() }}>
          <Microscope aria-hidden="true" /><strong>Лабораторная практика</strong><span>Проведите виртуальный опыт и разберите результат.</span>
        </button>
      </div>}
  </dialog>
}

