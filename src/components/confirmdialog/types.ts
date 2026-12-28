import type { SncPassThrough } from '../../types'

export type SncConfirmDialogPassThroughSections =
  'root' | 'icon' | 'message' | 'rejectButton' | 'acceptButton'

export interface SncConfirmDialogProps {
  /** Группа подтверждений, принимаемых этим экземпляром SncConfirmDialog. */
  group?: string
  /** Разрешить перетаскивание диалога. */
  draggable?: boolean
  /** Целевой контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncConfirmDialogPassThroughSections, SncConfirmDialogProps>
}
