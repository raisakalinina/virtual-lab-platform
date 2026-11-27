import { existingWordDetails, wordEquipment } from './wordEquipment'

export const equipmentShelves = [
  { id: 'main', label: 'Основная посуда' },
  { id: 'flasks', label: 'Перегонка и газы' },
  { id: 'samples', label: 'Хранение и микроскопия' },
  { id: 'measuring', label: 'Дозирование' },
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
  alternateImage?: { src: string; label: string }
  shelf?: EquipmentShelf
  video?: string
  poster?: string
  position: Position
  scale: number
}

export const labEquipment: LabEquipment[] = [
  {
    id: 'separatory-funnel', name: 'Делительная воронка',
    image: '/images/separatory-funnel.svg',
    shortDescription: 'Стеклянный сосуд с краном для разделения несмешивающихся жидкостей.',
    purpose: 'Разделение фаз и жидкостная экстракция.',
    structure: 'Корпус, верхняя пробка, кран и узкий сливной носик.',
    workingPrinciple: 'После отстаивания более плотная жидкость образует нижний слой. Его выпускают через кран, наблюдая за границей фаз.',
    application: 'Выделение органической фазы при подготовке экстракта к анализу.',
    safetyRules: 'Закрепляйте воронку на штативе. При работе с летучими растворителями сбрасывайте давление в вытяжном шкафу, направляя носик от людей.',
    position: { x: 15, y: 70 }, scale: 1.05,
  },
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
    image: '/images/liebig-condenser.svg',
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
    image: '/images/kipp-apparatus.svg',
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
