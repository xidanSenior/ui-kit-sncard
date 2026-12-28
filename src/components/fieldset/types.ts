import type { SncPassThrough } from '../../types'

export type SncFieldsetPassThroughSections =
  'root' | 'legend' | 'legendLabel' | 'toggleButton' | 'toggleIcon' | 'contentContainer' | 'content'

export interface SncFieldsetToggleEvent {
  originalEvent: Event
  value: boolean
}

export interface SncFieldsetProps {
  /** Заголовок (legend) группы полей. */
  legend?: string
  /** Разрешить сворачивание/разворачивание содержимого. */
  toggleable?: boolean
  /** Состояние свёрнутости (поддерживает v-model:collapsed). */
  collapsed?: boolean
  /** Дополнительные HTML-атрибуты кнопки сворачивания. */
  toggleButtonProps?: Record<string, unknown>
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncFieldsetPassThroughSections, SncFieldsetProps, { collapsed: boolean }>
}
