import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'
import type { OptionFieldAccessor } from '../../utils/options'

export type SncSelectPassThroughSections =
  | 'root'
  | 'label'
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
  | 'optionCheckIcon'
  | 'emptyMessage'
  | 'footer'

export interface SncVirtualScrollerOptions {
  /** Высота одного элемента списка в пикселях. */
  itemSize: number
  /** Количество дополнительных элементов буфера сверху и снизу (по умолчанию 4). */
  numToleratedItems?: number
}

export interface SncSelectChangeEvent {
  originalEvent: Event
  value: unknown
}

export interface SncSelectFilterEvent {
  originalEvent: Event
  value: string
}

export interface SncSelectProps {
  /** Выбранное значение (v-model). */
  modelValue?: unknown
  /** Список опций. */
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
  /** Плейсхолдер при отсутствии выбранного значения. */
  placeholder?: string
  /** Включить поиск по опциям внутри выпадающей панели. */
  filter?: boolean
  /** Плейсхолдер поля поиска. */
  filterPlaceholder?: string
  /** Поля объекта для поиска. */
  filterFields?: string[]
  /** Режим сопоставления фильтра. */
  filterMatchMode?: string
  /** Показывать кнопку очистки выбранного значения. */
  showClear?: boolean
  /** Разрешить произвольный текстовый ввод в поле выбора. */
  editable?: boolean
  /** Состояние загрузки списка. */
  loading?: boolean
  /** Кастомная иконка загрузки. */
  loadingIcon?: Component
  /** Показывать галочку у выбранной опции. */
  checkmark?: boolean
  /** Максимальная высота списка в выпадающей панели. */
  scrollHeight?: string
  /** Настройки лёгкого виртуального скролла для больших списков. */
  virtualScrollerOptions?: SncVirtualScrollerOptions
  /** Контейнер телепортации выпадающей панели ('body', селектор или 'self'). */
  appendTo?: string | HTMLElement | 'self'
  /** Поле уникального ключа при сравнении объектов. */
  dataKey?: string
  /** Текст при пустом списке опций. */
  emptyMessage?: string
  /** Текст при отсутствии результатов фильтра. */
  emptyFilterMessage?: string
  /** Размер поля выбора. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Растягивать на всю ширину. */
  fluid?: boolean
  /** Идентификатор элемента значения/инпута (для связи с label for). */
  labelId?: string
  /** ARIA-метка поля выбора. */
  ariaLabel?: string
  /** ID элемента, описывающего поле выбора. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncSelectPassThroughSections, SncSelectProps>
}
