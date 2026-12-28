import type { SncPassThrough } from '../../types'

export type SncConfirmPopupPassThroughSections =
  'root' | 'content' | 'icon' | 'message' | 'footer' | 'rejectButton' | 'acceptButton' | 'arrow'

export interface SncConfirmPopupProps {
  /** Группа подтверждений, принимаемых этим экземпляром SncConfirmPopup. */
  group?: string
  /** Целевой контейнер для Teleport ('body', CSS-селектор или 'self'). */
  appendTo?: string | HTMLElement
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncConfirmPopupPassThroughSections, SncConfirmPopupProps>
}
