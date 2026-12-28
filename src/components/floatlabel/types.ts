import type { SncPassThrough } from '../../types/common'

export type SncFloatLabelPassThroughSections = 'root'

export interface SncFloatLabelProps {
  /** Вариант расположения всплывающей подписи: над полем ('over'), внутри ('in') или на границе ('on'). */
  variant?: 'over' | 'in' | 'on'
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncFloatLabelPassThroughSections, SncFloatLabelProps>
}
