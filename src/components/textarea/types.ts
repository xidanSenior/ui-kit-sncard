import type { SncPassThrough, SncSize } from '../../types/common'

export type SncTextareaPassThroughSections = 'root'

export interface SncTextareaProps {
  /** Значение многострочного текстового поля (v-model). */
  modelValue?: string | null
  /** Автоматически подстраивать высоту под содержимое. */
  autoResize?: boolean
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
  pt?: SncPassThrough<SncTextareaPassThroughSections, SncTextareaProps>
}
