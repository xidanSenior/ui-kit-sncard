import type { SncPassThrough } from '../../types'

export type SncDividerLayout = 'horizontal' | 'vertical'
export type SncDividerType = 'solid' | 'dashed' | 'dotted'
export type SncDividerAlign = 'left' | 'center' | 'right' | 'top' | 'bottom'
export type SncDividerPassThroughSections = 'root' | 'content'

export interface SncDividerProps {
  /** Направление разделителя. */
  layout?: SncDividerLayout
  /** Тип линии разделителя. */
  type?: SncDividerType
  /** Выравнивание контента внутри разделителя. */
  align?: SncDividerAlign
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncDividerPassThroughSections, SncDividerProps>
}
