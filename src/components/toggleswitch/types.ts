import type { SncPassThrough } from '../../types/common'

export type SncToggleSwitchPassThroughSections = 'root' | 'input' | 'slider' | 'handle'

export interface SncToggleSwitchProps {
  /** Значение переключателя (v-model). */
  modelValue?: unknown
  /** Значение для включённого состояния. */
  trueValue?: unknown
  /** Значение для выключенного состояния. */
  falseValue?: unknown
  /** Имя поля формы. */
  name?: string
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** Идентификатор нативного input. */
  inputId?: string
  /** ARIA-метка переключателя. */
  ariaLabel?: string
  /** ID элемента, описывающего переключатель. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncToggleSwitchPassThroughSections, SncToggleSwitchProps>
}
