import type { SncPassThrough, SncSize } from '../../types/common'

export type SncInputTextPassThroughSections = 'root'

export interface SncInputTextProps {
  /** Значение текстового поля (v-model). */
  modelValue?: string | number | null
  /** Размер поля ввода. */
  size?: SncSize
  /** Вариант оформления поля. */
  variant?: 'outlined' | 'filled'
  /** Отображать поле в состоянии ошибки валидации. */
  invalid?: boolean
  /** Растягивать поле на всю доступную ширину. */
  fluid?: boolean
  /** Отключённое состояние поля. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputTextPassThroughSections, SncInputTextProps>
}
