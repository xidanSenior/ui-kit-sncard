import type { SncPassThrough } from '../../types/common'

export type SncInputGroupAddonPassThroughSections = 'root'

export interface SncInputGroupAddonProps {
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputGroupAddonPassThroughSections, SncInputGroupAddonProps>
}
