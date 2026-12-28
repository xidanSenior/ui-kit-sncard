import type { SncPassThrough } from '../../types'

export type SncButtonGroupPassThroughSections = 'root'

export interface SncButtonGroupProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncButtonGroupPassThroughSections, SncButtonGroupProps>
}
