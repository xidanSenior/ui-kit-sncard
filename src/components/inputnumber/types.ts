import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'

export type SncInputNumberPassThroughSections =
  | 'root'
  | 'input'
  | 'buttonGroup'
  | 'incrementButton'
  | 'incrementIcon'
  | 'decrementButton'
  | 'decrementIcon'

export interface SncInputNumberInputEvent {
  originalEvent: Event
  value: number | null
  formattedValue: string
}

export interface SncInputNumberBlurEvent {
  originalEvent: FocusEvent
  value: number | null
  formattedValue: string
}

export interface SncInputNumberProps {
  /** Числовое значение (v-model). */
  modelValue?: number | null
  /** Форматировать ли число согласно локали и параметрам. */
  format?: boolean
  /** Отображать кнопки увеличения/уменьшения. */
  showButtons?: boolean
  /** Расположение кнопок шага. */
  buttonLayout?: 'stacked' | 'horizontal' | 'vertical'
  /** Кастомная иконка кнопки увеличения. */
  incrementButtonIcon?: Component
  /** Кастомная иконка кнопки уменьшения. */
  decrementButtonIcon?: Component
  /** BCP 47 тег локали (например, 'ru-RU', 'en-US'). */
  locale?: string
  /** Алгоритм подбора локали Intl.NumberFormat. */
  localeMatcher?: 'lookup' | 'best fit'
  /** Режим форматирования числа. */
  mode?: 'decimal' | 'currency'
  /** Префикс перед значением. */
  prefix?: string
  /** Суффикс после значения. */
  suffix?: string
  /** Код валюты ISO 4217 для mode="currency". */
  currency?: string
  /** Способ отображения валюты. */
  currencyDisplay?: 'symbol' | 'code' | 'name'
  /** Использовать разделители разрядов. */
  useGrouping?: boolean
  /** Минимальное число знаков после запятой. */
  minFractionDigits?: number
  /** Максимальное число знаков после запятой. */
  maxFractionDigits?: number
  /** Минимально допустимое значение. */
  min?: number
  /** Максимально допустимое значение. */
  max?: number
  /** Шаг изменения значения кнопками и стрелками. */
  step?: number
  /** Разрешать пустое значение (null). */
  allowEmpty?: boolean
  /** Выделять содержимое при получении фокуса. */
  highlightOnFocus?: boolean
  /** Подсказка пустого поля. */
  placeholder?: string
  /** Идентификатор внутреннего элемента input. */
  inputId?: string
  /** Имя поля формы. */
  name?: string
  /** Атрибут autocomplete. */
  autocomplete?: string
  /** Режим только для чтения. */
  readonly?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Растягивать на всю ширину контейнера. */
  fluid?: boolean
  /** Размер поля ввода. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** ARIA-метка поля. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputNumberPassThroughSections, SncInputNumberProps>
}
