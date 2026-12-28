import type { SncPassThrough, SncSize } from '../../types/common'
import type { OptionFieldAccessor } from '../../utils/options'

export type SncAutoCompletePassThroughSections =
  | 'root'
  | 'input'
  | 'inputMultiple'
  | 'chipItem'
  | 'chip'
  | 'dropdown'
  | 'loader'
  | 'overlay'
  | 'list'
  | 'optionGroup'
  | 'option'
  | 'emptyMessage'

export interface SncAutoCompleteCompleteEvent {
  originalEvent: Event
  query: string
}

export interface SncAutoCompleteItemEvent {
  originalEvent: Event
  value: unknown
}

export interface SncAutoCompleteProps {
  /** Значение поля или массив значений в multiple-режиме (v-model). */
  modelValue?: unknown
  /** Список подсказок, обновляемый по событию @complete. */
  suggestions?: unknown[]
  /** Имя поля или функция для текста подсказки. */
  optionLabel?: OptionFieldAccessor<string>
  /** Имя поля или функция проверки отключённой опции. */
  optionDisabled?: OptionFieldAccessor<boolean>
  /** Имя поля или функция для заголовка группы. */
  optionGroupLabel?: OptionFieldAccessor<string>
  /** Имя поля или функция для дочерних элементов группы. */
  optionGroupChildren?: OptionFieldAccessor<unknown[]>
  /** Отображать кнопку раскрытия списка подсказок. */
  dropdown?: boolean
  /** Режим запроса при клике по кнопке dropdown ('blank' — пустой запрос, 'current' — текущий текст). */
  dropdownMode?: 'blank' | 'current'
  /** Разрешить множественный выбор в виде чипов. */
  multiple?: boolean
  /** Разрешать только значения из списка подсказок (очищать произвольный ввод при blur). */
  forceSelection?: boolean
  /** Задержка debounce перед событием @complete в миллисекундах. */
  delay?: number
  /** Минимальная длина строки для запуска поиска. */
  minLength?: number
  /** Показывать кнопку очистки поля. */
  showClear?: boolean
  /** Индикатор загрузки подсказок. */
  loading?: boolean
  /** Плейсхолдер поля ввода. */
  placeholder?: string
  /** Текст при отсутствии найденных подсказок. */
  emptySearchMessage?: string
  /** Максимальная высота выпадающего списка. */
  scrollHeight?: string
  /** Контейнер телепортации панели ('body', селектор или 'self'). */
  appendTo?: string | HTMLElement | 'self'
  /** Поле уникального ключа при сравнении объектов. */
  dataKey?: string
  /** Идентификатор внутреннего input. */
  inputId?: string
  /** Имя поля формы. */
  name?: string
  /** Размер поля. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** Растягивать на всю ширину. */
  fluid?: boolean
  /** ARIA-метка. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncAutoCompletePassThroughSections, SncAutoCompleteProps>
}
