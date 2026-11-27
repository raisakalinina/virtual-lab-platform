import { useEffect, useState } from 'react'
import { CircleHelp, FlaskConical, Microscope, MousePointer2 } from 'lucide-react'
import { equipmentShelves, labEquipment, type EquipmentShelf, type LabEquipment } from './data/labEquipment'
import { LaboratoryScene } from './components/LaboratoryScene'
import { EquipmentInfoPanel } from './components/EquipmentInfoPanel'
import { Modal } from './components/Modal'
import { LabTrainer } from './components/practice/LabTrainer'

export function App() {
  const [shelf, setShelf] = useState<EquipmentShelf>('main')
  const [practicing, setPracticing] = useState(false)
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

  function select(item: LabEquipment, anchor: HTMLButtonElement) {
    setSelection({ item, anchor })
  }

  return <>
    <header className="topbar">
      <div className="brand"><span className="brand-icon"><FlaskConical size={22} /></span><span>Интерактивная лаборатория</span></div>
      <div className="topbar-actions">
        <div className="topbar-actions" role="group" aria-label="Режим работы">
          <button className="secondary" aria-pressed={!practicing} onClick={() => setPracticing(false)}>Экскурсия</button>
          <button className="secondary" aria-pressed={practicing} onClick={() => {
            setSelection(null)
            setPracticing(true)
          }}><Microscope size={18} aria-hidden="true" /> Лабораторная практика</button>
        </div>
        <button className="secondary" onClick={() => setModal('help')}><CircleHelp size={18} /> Как пользоваться?</button>
      </div>
    </header>
    <main>
      {practicing ? <LabTrainer onExit={() => setPracticing(false)} /> : <>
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
    {selection && <EquipmentInfoPanel key={selection.item.id} item={selection.item} anchor={selection.anchor}
      onClose={() => { setSelection(null); selection.anchor.focus() }} />}
    {modal && <Modal key={modal} help={modal === 'help'} onClose={() => setModal(null)} onChoose={setPracticing}>
      {modal === 'welcome' ? <p>Выберите, с чего начать. Переключить режим можно в верхнем меню.</p>
        : practicing
          ? <p>Выберите опыт и выполните задание на виртуальном столе. Если нужна подсказка, откройте её под заданием. Кнопка «Попробовать снова» возвращает опыт к началу.</p>
          : <p>Выберите полку. Наведите курсор, чтобы увидеть название, или нажмите на предмет, чтобы открыть карточку. Клавиша Esc закрывает карточку.</p>}
    </Modal>}
  </>
}

