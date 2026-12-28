import type { SncPassThrough } from '../../types'

export type SncKnobPassThroughSections = 'root' | 'svg' | 'range' | 'value' | 'text'

export interface SncKnobProps {
  /** Текущее числовое значение (v-model). */
  modelValue?: number
  /** Размер SVG-элемента в пикселях. */
  size?: number
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения (запрещает изменение мышью и клавиатурой). */
  readonly?: boolean
  /** Шаг изменения значения. */
  step?: number
  /** Минимально допустимое значение. */
  min?: number
  /** Максимально допустимое значение. */
  max?: number
  /** Цвет заполненной дуги значения. */
  valueColor?: string
  /** Цвет фоновой дуги диапазона. */
  rangeColor?: string
  /** Цвет текстовой подписи внутри круга. */
  textColor?: string
  /** Толщина обводки дуги (в единицах viewBox 0..100). */
  strokeWidth?: number
  /** Отображать текстовое значение по центру. */
  showValue?: boolean
  /** Шаблон отображения значения: строка с `{value}` или функция форматирования. */
  valueTemplate?: string | ((value: number) => string)
  /** Значение атрибута tabindex. */
  tabindex?: number
  /** Атрибут aria-label. */
  ariaLabel?: string
  /** Атрибут aria-labelledby. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncKnobPassThroughSections, SncKnobProps>
}
