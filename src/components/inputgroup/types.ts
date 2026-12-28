import type { SncPassThrough } from '../../types/common'

export type SncInputGroupPassThroughSections = 'root'

export interface SncInputGroupProps {
  /** Растягивать группу на всю доступную ширину. */
  fluid?: boolean
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputGroupPassThroughSections, SncInputGroupProps>
}
