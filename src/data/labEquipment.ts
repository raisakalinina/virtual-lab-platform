import { existingWordDetails, wordEquipment } from './wordEquipment'

export const equipmentShelves = [
  { id: 'distillation', label: 'Перегонка', items: ['kjeldahl-flask', 'wurtz-flask', 'claisen-flask', 'arbuzov-flask'] },
  { id: 'gases', label: 'Газы', items: ['drechsel-bottle', 'wurtz-flask', 'woulff-bottle', 'tishchenko-bottle', 'gasometer', 'gas-collection-vessel', 'kipp-apparatus'] },
  { id: 'storage', label: 'Хранение / высушивание / охлаждение',
    items: ['reagent-bottle', 'ground-stopper-bottle', 'desiccator', 'weighing-bottle', 'liebig-condenser'] },
  { id: 'measuring', label: 'Дозирование', items: ['graduated-pipette', 'mohr-pipette', 'sahli-pipette', 'pasteur-pipette', 'automatic-pipette', 'burette'] },
  { id: 'microscopy', label: 'Микроскопия', items: ['petri-dish', 'microbiology-tube', 'microscope-slide', 'cover-slip'] },
] as const

export type EquipmentShelf = typeof equipmentShelves[number]['id']

type Position = { x: number; y: number }

export interface LabEquipment {
  id: string
  name: string
  shortDescription: string
  purpose: string
  structure: string
  workingPrinciple: string
  application: string
  safetyRules: string
  image: string
  cardImage?: string
  cardImageCaption?: string
  alternateImage?: {
    src: string
    label: string
    caption?: string
    details?: Pick<LabEquipment, 'name' | 'shortDescription' | 'purpose' | 'structure' | 'workingPrinciple' | 'application'>
  }
  video?: string
  videoSource?: string
  poster?: string
  position: Position
  scale: number
}

export const labEquipment: LabEquipment[] = [
  {
    id: 'desiccator', name: 'Эксикатор',
    image: '/images/desiccator.svg',
    ...existingWordDetails['desiccator'],
    position: { x: 29, y: 72 }, scale: 1.25,
  },
  {
    id: 'kjeldahl-flask', name: 'Колба Кьельдаля',
    image: '/images/kjeldahl-flask.svg',
    ...existingWordDetails['kjeldahl-flask'],
    position: { x: 43, y: 71 }, scale: 1.04,
  },
  {
    id: 'liebig-condenser', name: 'Холодильник Либиха',
    video: 'https://om5ny5vjfpfov7qt.public.blob.vercel-storage.com/%D0%A5%D0%BE%D0%BB%D0%BE%D0%B4%D0%B8%D0%BB%D1%8C%D0%BD%D0%B8%D0%BA%D0%B8%20.mp4',
    videoSource: 'https://youtu.be/TCClMYcXOp0?si=HlxC6i-c6r41EB1a',
    image: '/images/liebig-condenser.svg',
    cardImage: '/images/photos/liebig-condenser.png',
    shortDescription: 'Прямоточный водяной холодильник для конденсации паров.',
    purpose: 'Охлаждение пара и перевод его в жидкую фазу.',
    structure: 'Внутренняя трубка для пара окружена водяной рубашкой с двумя штуцерами.',
    workingPrinciple: 'Вода поступает через нижний штуцер и выходит через верхний, заполняя рубашку. Пар отдаёт тепло через стенку и конденсируется.',
    application: 'Конденсация паров воды при учебной демонстрации перегонки.',
    safetyRules: 'Закрепляйте холодильник и шланги. Проверяйте подачу воды перед нагреванием.',
    position: { x: 57, y: 70 }, scale: 1.17,
  },
  {
    id: 'kipp-apparatus', name: 'Аппарат Киппа',
    video: 'https://om5ny5vjfpfov7qt.public.blob.vercel-storage.com/%D0%90%D0%BF%D0%BF%D0%B0%D1%80%D0%B0%D1%82%20%D0%9A%D0%B8%D0%BF%D0%B0%20.mp4',
    videoSource: 'https://vkvideo.ru/video-93343283_171736799',
    image: '/images/kipp-apparatus.svg',
    cardImage: '/images/photos/kipp-apparatus.webp',
    shortDescription: 'Трёхкамерный стеклянный прибор для получения газа по мере необходимости.',
    purpose: 'Получение небольших объёмов газа в лаборатории.',
    structure: 'Три сообщающиеся камеры и газоотвод с краном.',
    workingPrinciple: 'Изменение давления внутри устройства меняет уровень жидкости и тем самым управляет её контактом с твёрдым реагентом.',
    application: 'Учебный разбор принципа саморегулирования подачи газа.',
    safetyRules: 'Перед использованием преподаватель проверяет целостность прибора и пригодность установки для выбранного газа.',
    position: { x: 71.5, y: 71 }, scale: 1.12,
  },
  {
    id: 'weighing-bottle', name: 'Бюкс',
    image: '/images/weighing-bottle.svg',
    ...existingWordDetails['weighing-bottle'],
    position: { x: 85, y: 72 }, scale: 1.26,
  },
  ...wordEquipment,
]

export function equipmentOnShelf(shelf: EquipmentShelf) {
  const selected = equipmentShelves.find(group => group.id === shelf)!
  return selected.items.map((id, index) => {
    const item = labEquipment.find(equipment => equipment.id === id)!
    return { ...item, position: { ...item.position, x: 100 * (index + 1) / (selected.items.length + 1) } }
  })
}