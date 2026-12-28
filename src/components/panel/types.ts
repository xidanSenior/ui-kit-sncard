import type { SncPassThrough } from '../../types'

export type SncPanelPassThroughSections =
  | 'root'
  | 'header'
  | 'title'
  | 'headerActions'
  | 'toggleButton'
  | 'contentContainer'
  | 'content'
  | 'footer'

export interface SncPanelToggleEvent {
  originalEvent: Event
  value: boolean
}

export interface SncPanelProps {
  /** Заголовок панели. */
  header?: string
  /** Разрешить сворачивание/разворачивание содержимого. */
  toggleable?: boolean
  /** Состояние свёрнутости (поддерживает v-model:collapsed). */
  collapsed?: boolean
  /** Дополнительные HTML-атрибуты кнопки сворачивания. */
  toggleButtonProps?: Record<string, unknown>
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncPanelPassThroughSections, SncPanelProps, { collapsed: boolean }>
}
