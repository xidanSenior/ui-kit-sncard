import type { SncPassThrough, SncSize, SncTreeNode } from '../../types'
import type { SncTreeSelectionKeys } from '../../utils/tree'
import type { SncTreeFilterMode, SncTreeSelectionMode } from '../tree/types'

export type SncTreeSelectDisplay = 'comma' | 'chip'

export type SncTreeSelectPassThroughSections =
  | 'root'
  | 'labelContainer'
  | 'label'
  | 'chip'
  | 'clearIcon'
  | 'dropdown'
  | 'dropdownIcon'
  | 'overlay'
  | 'tree'

export interface SncTreeSelectProps {
  /** Словарь выбранных ключей дерева (v-model). */
  modelValue?: SncTreeSelectionKeys | null
  /** Иерархический массив опций дерева. */
  options?: SncTreeNode[]
  /** Режим выбора узлов. */
  selectionMode?: SncTreeSelectionMode
  /** Отображение выбранных значений: через запятую или в виде чипов. */
  display?: SncTreeSelectDisplay
  /** Текст-заполнитель при пустом значении. */
  placeholder?: string
  /** Показывать кнопку очистки значения. */
  showClear?: boolean
  /** Включить поиск по дереву. */
  filter?: boolean
  /** Режим фильтрации дерева. */
  filterMode?: SncTreeFilterMode
  /** Поля узла для фильтрации. */
  filterBy?: string
  /** Подсказка в поле поиска. */
  filterPlaceholder?: string
  /** Сообщение при отсутствии узлов. */
  emptyMessage?: string
  /** Максимальная высота области прокрутки оверлея. */
  scrollHeight?: string
  /** Контейнер Teleport ('body', селектор, HTMLElement или 'self'). */
  appendTo?: string | HTMLElement
  /** Визуальный вариант поля. */
  variant?: 'outlined' | 'filled'
  /** Размер компонента. */
  size?: SncSize
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Растянуть на 100% ширины. */
  fluid?: boolean
  /** ARIA-метка поля. */
  ariaLabel?: string
  /** Ссылка на ID элемента с ARIA-меткой. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTreeSelectPassThroughSections, SncTreeSelectProps>
}
