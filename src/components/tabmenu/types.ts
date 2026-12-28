import type { SncMenuItem, SncPassThrough } from '../../types'

export type SncTabMenuPassThroughSections =
  'root' | 'tablist' | 'item' | 'itemLink' | 'itemIcon' | 'itemLabel' | 'activeBar'

export interface SncTabMenuTabChangeEvent {
  originalEvent: Event
  index: number
}

export interface SncTabMenuProps {
  /** Массив пунктов навигации. */
  model: SncMenuItem[]
  /** Индекс активного пункта (v-model:activeIndex). */
  activeIndex?: number
  /** ARIA-метка навигационного списка. */
  ariaLabel?: string
  /** Ссылка на ID элемента с ARIA-меткой. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabMenuPassThroughSections, SncTabMenuProps>
}
