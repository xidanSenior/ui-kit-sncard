import type { SncMenuItem, SncPassThrough } from '../../types'

export type SncBreadcrumbPassThroughSections =
  'root' | 'list' | 'homeItem' | 'item' | 'itemLink' | 'itemIcon' | 'itemLabel' | 'separator'

export interface SncBreadcrumbProps {
  /** Корневой пункт навигации (обычно «Главная» с иконкой домика). */
  home?: SncMenuItem
  /** Цепочка пунктов навигации. */
  model?: SncMenuItem[]
  /** ARIA-метка навигационной цепочки. */
  ariaLabel?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncBreadcrumbPassThroughSections, SncBreadcrumbProps>
}
