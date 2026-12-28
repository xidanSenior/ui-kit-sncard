import type { Placement } from '@floating-ui/dom'
import type { SncPassThrough } from '../../types'

export type SncPopoverPassThroughSections = 'root' | 'content' | 'arrow'

export interface SncPopoverProps {
  /** Закрывать поповер при клике вне его области. */
  dismissable?: boolean
  /** Закрывать поповер по нажатию Escape. */
  closeOnEscape?: boolean
  /** Предпочтительное расположение относительно элемента-триггера. */
  placement?: Placement
  /** Целевой контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncPopoverPassThroughSections, SncPopoverProps>
}
