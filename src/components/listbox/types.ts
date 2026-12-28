import type { StyleValue } from 'vue'
import type { SncPassThrough } from '../../types/common'
import type { OptionFieldAccessor } from '../../utils/options'

export type SncListboxPassThroughSections =
  | 'root'
  | 'header'
  | 'filterContainer'
  | 'filterInput'
  | 'filterIcon'
  | 'listContainer'
  | 'list'
  | 'optionGroup'
  | 'option'
  | 'optionCheckIcon'
  | 'emptyMessage'
  | 'footer'

export interface SncListboxChangeEvent {
  originalEvent: Event
  value: unknown
}

export interface SncListboxFilterEvent {
  originalEvent: Event
  value: string
}

export interface SncListboxProps {
  /** Выбранное значение или массив значений (v-model). */
  modelValue?: unknown
  /** Список опций (плоский или сгруппированный). */
  options?: unknown[]
  /** Имя поля или функция для текста опции. */
  optionLabel?: OptionFieldAccessor<string>
  /** Имя поля или функция для значения опции. */
  optionValue?: OptionFieldAccessor
  /** Имя поля или функция проверки отключённой опции. */
  optionDisabled?: OptionFieldAccessor<boolean>
  /** Имя поля или функция для заголовка группы. */
  optionGroupLabel?: OptionFieldAccessor<string>
  /** Имя поля или функция для дочерних элементов группы. */
  optionGroupChildren?: OptionFieldAccessor<unknown[]>
  /** Разрешать множественный выбор. */
  multiple?: boolean
  /** Отображать галочку рядом с выбранной опцией. */
  checkmark?: boolean
  /** Включить поле поиска/фильтрации опций. */
  filter?: boolean
  /** Плейсхолдер поля фильтрации. */
  filterPlaceholder?: string
  /** Поля объекта, по которым выполняется фильтрация. */
  filterFields?: string[]
  /** Режим сопоставления фильтра (FilterMatchMode). */
  filterMatchMode?: string
  /** Выделять фон выбранных элементов. */
  highlightOnSelect?: boolean
  /** Чередовать фон строк списка. */
  striped?: boolean
  /** Максимальная высота прокручиваемого списка. */
  scrollHeight?: string
  /** Инлайн-стили контейнера списка. */
  listStyle?: StyleValue
  /** Поле уникального ключа при сравнении объектов. */
  dataKey?: string
  /** Текст при пустом списке опций. */
  emptyMessage?: string
  /** Текст при отсутствии результатов фильтрации. */
  emptyFilterMessage?: string
  /** Отключённое состояние. */
  disabled?: boolean
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** ARIA-метка списка. */
  ariaLabel?: string
  /** ID элемента, описывающего список. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncListboxPassThroughSections, SncListboxProps>
}
