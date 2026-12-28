import type { SncMenuItem, SncPassThrough } from '../../types'

export type SncMenuPassThroughSections =
  | 'root'
  | 'start'
  | 'list'
  | 'submenuLabel'
  | 'separator'
  | 'item'
  | 'itemContent'
  | 'itemLink'
  | 'itemIcon'
  | 'itemLabel'
  | 'end'

export interface SncMenuProps {
  /** Дерево пунктов меню (поддерживаются группы items и разделители separator). */
  model?: SncMenuItem[]
  /** Отображать меню как всплывающий оверлей (управляется через toggle/show/hide). */
  popup?: boolean
  /** Контейнер Teleport в режиме popup ('body', CSS-селектор, HTMLElement или 'self'). */
  appendTo?: string | HTMLElement
  /** Порядок фокуса для списка меню. */
  tabindex?: number
  /** ARIA-метка меню. */
  ariaLabel?: string
  /** Ссылка на ID элемента с ARIA-меткой. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncMenuPassThroughSections, SncMenuProps>
}
