import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'
import type { OptionFieldAccessor } from '../../utils/options'

export type SncMultiSelectPassThroughSections =
  | 'root'
  | 'labelContainer'
  | 'label'
  | 'chipItem'
  | 'chip'
  | 'clearIcon'
  | 'dropdown'
  | 'dropdownIcon'
  | 'loadingIcon'
  | 'overlay'
  | 'header'
  | 'filterContainer'
  | 'filterInput'
  | 'listContainer'
  | 'list'
  | 'optionGroup'
  | 'option'
  | 'emptyMessage'
  | 'footer'

export interface SncMultiSelectChangeEvent {
  originalEvent: Event
  value: unknown[]
}

export interface SncMultiSelectAllChangeEvent {
  originalEvent: Event
  checked: boolean
}

export interface SncMultiSelectFilterEvent {
  originalEvent: Event
  value: string
}

export interface SncMultiSelectProps {
  /** Массив выбранных значений (v-model). */
  modelValue?: unknown[] | null
  /** Список доступных опций. */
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
  /** Формат отображения выбранных значений: через запятую или в виде чипов. */
  display?: 'comma' | 'chip'
  /** Максимальное число отображаемых подписей до сворачивания в счётчик. */
  maxSelectedLabels?: number
  /** Шаблон счётчика при превышении maxSelectedLabels (например, 'Выбрано: {0}'). */
  selectedItemsLabel?: string
  /** Управляемое состояние чекбокса «Выбрать все» (null — автоматический расчёт). */
  selectAll?: boolean | null
  /** Отображать чекбокс «Выбрать все» в шапке панели. */
  showToggleAll?: boolean
  /** Максимальное количество выбираемых элементов. */
  selectionLimit?: number
  /** Плейсхолдер пустого поля. */
  placeholder?: string
  /** Включить поиск по опциям. */
  filter?: boolean
  /** Плейсхолдер поля поиска. */
  filterPlaceholder?: string
  /** Поля объекта для поиска. */
  filterFields?: string[]
  /** Режим сопоставления фильтра. */
  filterMatchMode?: string
  /** Показывать кнопку очистки выбранных значений. */
  showClear?: boolean
  /** Состояние загрузки. */
  loading?: boolean
  /** Кастомная иконка загрузки. */
  loadingIcon?: Component
  /** Максимальная высота списка опций. */
  scrollHeight?: string
  /** Контейнер телепортации панели ('body', селектор или 'self'). */
  appendTo?: string | HTMLElement | 'self'
  /** Поле уникального ключа при сравнении объектов. */
  dataKey?: string
  /** Текст при пустом списке опций. */
  emptyMessage?: string
  /** Текст при отсутствии результатов фильтра. */
  emptyFilterMessage?: string
  /** Размер поля. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Растягивать на всю ширину. */
  fluid?: boolean
  /** Идентификатор элемента значения. */
  labelId?: string
  /** ARIA-метка. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncMultiSelectPassThroughSections, SncMultiSelectProps>
}
