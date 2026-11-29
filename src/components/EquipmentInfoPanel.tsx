import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { BookOpen, Clapperboard, Maximize2, X } from 'lucide-react'
import type { LabEquipment } from '../data/labEquipment'

function VideoPlayer({ item }: { item: LabEquipment }) {
  const [missing, setMissing] = useState(false)
  if (!item.video || missing) return <div className="video-placeholder"><Clapperboard />Видеодемонстрация скоро появится</div>
  return <video controls playsInline preload="none" poster={item.poster ?? item.image}
    src={item.video} onError={() => setMissing(true)} aria-label={'Видеодемонстрация — ' + item.name} />
}

const theory = [['purpose', 'Назначение'], ['structure', 'Особенности строения'],
  ['workingPrinciple', 'Принцип работы'], ['application', 'Пример применения'],
  ['safetyRules', 'Правила использования']] as const

export function EquipmentInfoPanel({ item, anchor, onClose }: {
  item: LabEquipment; anchor: HTMLElement; onClose: () => void
}) {
  const [video, setVideo] = useState(false)
  const [showAlternate, setShowAlternate] = useState(false)
  const photo = showAlternate ? item.alternateImage : undefined
  const image = photo?.src ?? item.cardImage ?? item.image
  const details = { ...item, ...photo?.details }
  const caption = photo ? photo.caption : item.cardImageCaption
  const imageLabel = caption ?? photo?.label ?? item.name
  const preview = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [position, setPosition] = useState<CSSProperties>({})
  useEffect(() => {
    const update = () => {
      if (matchMedia('(max-width: 720px)').matches) {
        setPosition({})
        return
      }
      const bounds = anchor.getBoundingClientRect()
      const width = panel.current!.offsetWidth
      const gap = 14
      const left = bounds.right + gap + width <= innerWidth - gap ? bounds.right + gap : bounds.left - width - gap
      const top = Math.max(gap, Math.min(bounds.top - 80, innerHeight - panel.current!.offsetHeight - gap))
      setPosition({ left: Math.max(gap, Math.min(left, innerWidth - width - gap)), top })
    }
    const observer = new ResizeObserver(update)
    observer.observe(panel.current!)
    observer.observe(anchor)
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update)
    }
  }, [anchor])

  useEffect(() => {
    panel.current?.focus({ preventScroll: true })
  }, [])

  return <aside ref={panel} tabIndex={-1} className="info-panel" style={position} aria-labelledby="equipment-title">
    <button className="icon-button panel-close" onClick={onClose} aria-label="Закрыть карточку"><X /></button>
    <div className="info-hero">
      <button type="button" className="info-image-button" aria-label={`Увеличить изображение: ${imageLabel}`} aria-haspopup="dialog" onClick={() => preview.current?.showModal()}>
        <img src={image} alt="" />
        <span className="info-image-zoom"><Maximize2 size={15} aria-hidden="true" /></span>
      </button>
      <div>
        <h2 id="equipment-title">{details.name}</h2>
        <p>{details.shortDescription}</p>
        {caption && <p><small>{caption}</small></p>}
      </div>
    </div>
    {item.video && <div className="info-switch" role="group" aria-label="Разделы карточки">
      <button aria-pressed={!video} onClick={() => setVideo(false)}><BookOpen size={17} /> Теория</button>
      <button aria-pressed={video} onClick={() => setVideo(true)}><Clapperboard size={17} /> Видео</button>
    </div>}
    {!video && item.alternateImage && <div className="info-photo-options" role="group" aria-label="Варианты изображения">
      <button className="secondary" aria-pressed={!showAlternate} onClick={() => setShowAlternate(false)}>Основной вид</button>
      <button className="secondary" aria-pressed={showAlternate} onClick={() => setShowAlternate(true)}>{item.alternateImage.label}</button>
    </div>}
    <div className="info-content">
      {video ? <>
        <VideoPlayer item={item} />
        {item.videoSource && <p className="info-video-source">
          <a href={item.videoSource} target="_blank" rel="noopener noreferrer">Источник видео</a>
        </p>}
      </> : theory.map(([key, title], index) =>
        <details key={key} open={index === 0 || undefined}><summary>{title}</summary><p>{details[key]}</p></details>)}
    </div>
    <dialog ref={preview} className="equipment-image-preview" aria-label={imageLabel}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <figure>
        <button type="button" autoFocus className="icon-button preview-close" aria-label="Закрыть изображение" onClick={() => preview.current?.close()}><X /></button>
        <img src={image} alt={imageLabel} />
        <figcaption>{imageLabel}</figcaption>
      </figure>
    </dialog>
  </aside>
}

