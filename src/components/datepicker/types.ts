import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'

export type SncDatePickerModelValue = Date | Date[] | Array<Date | null> | null | undefined

export type SncDatePickerPassThroughSections =
  | 'root'
  | 'input'
  | 'dropdown'
  | 'clearIcon'
  | 'panel'
  | 'header'
  | 'title'
  | 'table'
  | 'day'
  | 'monthPicker'
  | 'yearPicker'
  | 'timePicker'
  | 'buttonbar'

export interface SncDatePickerMonthChangeEvent {
  month: number
  year: number
}

export interface SncDatePickerYearChangeEvent {
  month: number
  year: number
}

export interface SncDatePickerProps {
  /** Выбранная дата, массив дат или диапазон (v-model). */
  modelValue?: SncDatePickerModelValue
  /** Режим выбора дат: одиночный, множественный или диапазон. */
  selectionMode?: 'single' | 'multiple' | 'range'
  /** Формат даты в стиле PrimeVue (по умолчанию из локали, например 'dd.mm.yy'). */
  dateFormat?: string
  /** Отображать выбор времени под календарём. */
  showTime?: boolean
  /** Формат часов ('24' или '12'). */
  hourFormat?: '12' | '24'
  /** Отображать выбор секунд. */
  showSeconds?: boolean
  /** Отображать только выбор времени без календаря. */
  timeOnly?: boolean
  /** Шаг изменения часов. */
  stepHour?: number
  /** Шаг изменения минут. */
  stepMinute?: number
  /** Шаг изменения секунд. */
  stepSecond?: number
  /** Начальный режим календаря ('date' | 'month' | 'year'). */
  view?: 'date' | 'month' | 'year'
  /** Минимально допустимая дата. */
  minDate?: Date | null
  /** Максимально допустимая дата. */
  maxDate?: Date | null
  /** Список конкретных недоступных дат. */
  disabledDates?: Date[]
  /** Номера недоступных дней недели (0 — воскресенье .. 6 — суббота). */
  disabledDays?: number[]
  /** Отображать кнопку/иконку календаря. */
  showIcon?: boolean
  /** Способ отображения иконки календаря. */
  iconDisplay?: 'button' | 'input'
  /** Кастомная иконка календаря. */
  icon?: Component
  /** Отображать нижнюю панель с кнопками «Сегодня» и «Очистить». */
  showButtonBar?: boolean
  /** Показывать кнопку очистки поля. */
  showClear?: boolean
  /** Отображать календарь встроенным (inline) без выпадающего окна. */
  inline?: boolean
  /** Разрешить ручной ввод даты с клавиатуры. */
  manualInput?: boolean
  /** Количество одновременно отображаемых месяцев. */
  numberOfMonths?: number
  /** Показывать дни соседних месяцев в сетке. */
  showOtherMonths?: boolean
  /** Разрешать выбор дней соседних месяцев. */
  selectOtherMonths?: boolean
  /** Отображать колонку номеров недель (ISO). */
  showWeek?: boolean
  /** Плейсхолдер поля ввода. */
  placeholder?: string
  /** Идентификатор поля input. */
  inputId?: string
  /** Имя поля формы. */
  name?: string
  /** Контейнер телепортации панели ('body', селектор или 'self'). */
  appendTo?: string | HTMLElement | 'self'
  /** Размер поля ввода. */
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
  /** ARIA-метка поля. */
  ariaLabel?: string
  /** ID элемента, описывающего поле. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncDatePickerPassThroughSections, SncDatePickerProps>
}
