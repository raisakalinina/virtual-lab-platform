import { useEffect, useState } from 'react'
import { CircleHelp, FlaskConical, Microscope, MousePointer2 } from 'lucide-react'
import { equipmentShelves, labEquipment, type EquipmentShelf, type LabEquipment } from './data/labEquipment'
import { LaboratoryScene } from './components/LaboratoryScene'
import { EquipmentInfoPanel } from './components/EquipmentInfoPanel'
import { Modal } from './components/Modal'
import { LabTrainer } from './components/practice/LabTrainer'
import type { PracticeId } from './data/labPractices'

import { readTheme, ThemePicker, themeKey } from './components/ThemePicker'

const authors = 'Калинина Мария, Кочегарова Маргарита'
const group = 'ВЕТ-25-17'
const assignment = 'СРС по лабораторному делу'

export function App() {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(themeKey, theme) } catch { /* Storage may be blocked. */ }
  }, [theme])

  const [shelf, setShelf] = useState<EquipmentShelf>('main')
  const [practicing, setPracticing] = useState(false)
  const [selectedPractice, setSelectedPractice] = useState<PracticeId>()
  const [modal, setModal] = useState<'welcome' | 'help' | null>('welcome')
  const [selection, setSelection] = useState<{ item: LabEquipment; anchor: HTMLButtonElement } | null>(null)

  useEffect(() => {
    if (!selection || modal) return
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelection(null)
        selection.anchor.focus()
      }
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [selection, modal])

  function chooseMode(practice: boolean) {
    setSelection(null)
    setSelectedPractice(undefined)
    setPracticing(practice)
  }

  function select(item: LabEquipment, anchor: HTMLButtonElement) {
    setSelection({ item, anchor })
  }

  return <>
    <header className="topbar">
      <div className="brand"><span className="brand-icon"><FlaskConical size={22} /></span><span>Интерактивная лаборатория</span></div>
      <div className="topbar-actions">
        <div className="topbar-actions" role="group" aria-label="Режим работы">
          <button className="secondary" aria-pressed={!practicing} onClick={() => chooseMode(false)}>Экскурсия</button>
          <button className="secondary" aria-pressed={practicing} onClick={() => chooseMode(true)}><Microscope size={18} aria-hidden="true" /> Лабораторная практика</button>
        </div>
        <ThemePicker theme={theme} onChange={setTheme} />
        <button className="secondary" onClick={() => setModal('help')}><CircleHelp size={18} /> Как пользоваться?</button>
      </div>
    </header>
    <main>
      {practicing ? <LabTrainer selected={selectedPractice} onSelect={setSelectedPractice}
        onExit={() => chooseMode(false)} /> : <>
      <div className="heading">
        <h1>Лабораторная посуда<br className="heading-break" /> специального назначения</h1>
        <p className="hint"><MousePointer2 size={17} /> Выберите предмет на столе, чтобы изучить его.</p>
      </div>
      <div className="equipment-shelves" role="group" aria-label="Полки с лабораторной посудой">
        {equipmentShelves.map(option => <button key={option.id} className="secondary" aria-pressed={shelf === option.id} onClick={() => {
          if (shelf === option.id) return
          setSelection(null)
          setShelf(option.id)
        }}>{option.label}</button>)}
      </div>
      <LaboratoryScene items={labEquipment.filter(item => (item.shelf ?? 'main') === shelf)}
        selected={selection?.item.id} onSelect={select} />
      </>}
    </main>
    <footer className="site-credit">
      <span>© {authors}, группа {group}</span>
      <span>{assignment}</span>
    </footer>
    {selection && <EquipmentInfoPanel key={selection.item.id} item={selection.item} anchor={selection.anchor}
      onClose={() => { setSelection(null); selection.anchor.focus() }} />}
    {modal && <Modal key={modal} help={modal === 'help'} onClose={() => setModal(null)} onChoose={chooseMode}>
      {modal === 'welcome' ? <>
        <div className="welcome-credit"><strong>{assignment}</strong><p>{authors}. Группа {group}.</p></div>
        <p>Выберите, с чего начать. Режим можно поменять в верхнем меню.</p>
        <ThemePicker theme={theme} onChange={setTheme} />
      </>
        : practicing
          ? <p>Выберите опыт и выполните задание на виртуальном столе. Если нужна подсказка, откройте её под заданием. Кнопка «Попробовать снова» возвращает опыт к началу.</p>
          : <p>Выберите полку. Нажмите на предмет, чтобы открыть карточку.</p>}
    </Modal>}
  </>
}

