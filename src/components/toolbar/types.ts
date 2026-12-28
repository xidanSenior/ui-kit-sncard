import type { SncPassThrough } from '../../types'

export type SncToolbarPassThroughSections = 'root' | 'start' | 'center' | 'end'

export interface SncToolbarProps {
  /** Доступная метка aria-label для панели инструментов. */
  ariaLabel?: string
  /** Ссылка на элемент-метку aria-labelledby. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncToolbarPassThroughSections, SncToolbarProps>
}
