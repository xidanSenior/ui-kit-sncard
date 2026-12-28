import type { SncPassThrough, SncSeverity } from '../../types'

export type SncBadgeSize = 'small' | 'large' | 'xlarge'
export type SncBadgePassThroughSections = 'root'

export interface SncBadgeProps {
  /** Отображаемое значение внутри бейджа. */
  value?: string | number
  /** Цветовая роль бейджа. */
  severity?: SncSeverity
  /** Размер бейджа. */
  size?: SncBadgeSize
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncBadgePassThroughSections, SncBadgeProps>
}
