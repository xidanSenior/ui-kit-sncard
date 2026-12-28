import type { SncPassThrough } from '../../types'

export type SncCardPassThroughSections =
  'root' | 'header' | 'body' | 'caption' | 'title' | 'subtitle' | 'content' | 'footer'

export interface SncCardProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncCardPassThroughSections, SncCardProps>
}
