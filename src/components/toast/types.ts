import type { SncToastMessageOptions } from '../../services/toast'
import type { SncPassThrough } from '../../types'

export type SncToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'center'

export type SncToastPassThroughSections =
  | 'root'
  | 'message'
  | 'messageContent'
  | 'messageIcon'
  | 'messageText'
  | 'summary'
  | 'detail'
  | 'closeButton'
  | 'closeIcon'

export interface SncToastCloseEvent {
  message: SncToastMessageOptions
}

export interface SncToastProps {
  /** Группа уведомлений, принимаемых этим экземпляром SncToast. */
  group?: string
  /** Позиция контейнера уведомлений на экране. */
  position?: SncToastPosition
  /** Автоматически управлять z-index через useZIndex. */
  autoZIndex?: boolean
  /** Пользовательский базовый z-index (если autoZIndex === false). */
  baseZIndex?: number
  /** Контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncToastPassThroughSections, SncToastProps>
}
