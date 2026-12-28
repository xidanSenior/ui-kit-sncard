import type { SncPassThrough } from '../../types'

export type SncProgressBarMode = 'determinate' | 'indeterminate'
export type SncProgressBarPassThroughSections = 'root' | 'value' | 'label'

export interface SncProgressBarProps {
  /** Текущее значение прогресса (0–100) для режима determinate. */
  value?: number
  /** Режим работы индикатора. */
  mode?: SncProgressBarMode
  /** Показывать текстовое значение прогресса внутри полосы. */
  showValue?: boolean
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncProgressBarPassThroughSections, SncProgressBarProps>
}
