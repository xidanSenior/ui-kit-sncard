import type { SncPassThrough, SncSize } from '../../types/common'

export type SncRadioButtonPassThroughSections = 'root' | 'input' | 'box' | 'icon'

export interface SncRadioButtonProps {
  /** Текущее выбранное значение группы (v-model). */
  modelValue?: unknown
  /** Значение данной радиокнопки. */
  value?: unknown
  /** Имя группы радиокнопок. */
  name?: string
  /** Размер радиокнопки. */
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
  /** ID элемента, описывающего радиокнопку. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncRadioButtonPassThroughSections, SncRadioButtonProps>
}
