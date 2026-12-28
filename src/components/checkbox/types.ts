import type { SncPassThrough, SncSize } from '../../types/common'

export type SncCheckboxPassThroughSections = 'root' | 'input' | 'box' | 'icon'

export interface SncCheckboxProps {
  /** Значение чекбокса (boolean в binary-режиме или массив значений). */
  modelValue?: unknown
  /** Значение текущего элемента при работе с массивом. */
  value?: unknown
  /** Имя поля формы. */
  name?: string
  /** Бинарный режим (boolean или trueValue/falseValue). */
  binary?: boolean
  /** Неопределённое состояние (indeterminate). */
  indeterminate?: boolean
  /** Значение для отмеченного состояния в binary-режиме. */
  trueValue?: unknown
  /** Значение для снятого состояния в binary-режиме. */
  falseValue?: unknown
  /** Размер чекбокса. */
  size?: SncSize
  /** Вариант оформления. */
  variant?: 'outlined' | 'filled'
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** Идентификатор нативного input. */
  inputId?: string
  /** ARIA-метка элемента. */
  ariaLabel?: string
  /** ID элемента, описывающего чекбокс. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncCheckboxPassThroughSections, SncCheckboxProps>
}
