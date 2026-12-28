import type { SncPassThrough } from '../../types/common'

export type SncIconFieldPassThroughSections = 'root'

export interface SncIconFieldProps {
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncIconFieldPassThroughSections, SncIconFieldProps>
}
