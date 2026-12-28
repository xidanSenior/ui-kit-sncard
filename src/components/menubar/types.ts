import type { SncMenuItem, SncPassThrough } from '../../types'

export type SncMenubarPassThroughSections =
  | 'root'
  | 'start'
  | 'button'
  | 'rootList'
  | 'submenu'
  | 'separator'
  | 'item'
  | 'itemContent'
  | 'itemLink'
  | 'itemIcon'
  | 'itemLabel'
  | 'submenuIcon'
  | 'end'

export interface SncMenubarProps {
  /** Дерево пунктов навигационной панели (поддерживается произвольная вложенность items). */
  model?: SncMenuItem[]
  /** Брейкпоинт переключения в мобильный режим (например, '960px'). */
  breakpoint?: string
  /** ARIA-метка навигационной панели. */
  ariaLabel?: string
  /** Ссылка на ID элемента с ARIA-меткой. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncMenubarPassThroughSections, SncMenubarProps>
}
