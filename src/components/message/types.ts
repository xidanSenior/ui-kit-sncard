import type { Component } from 'vue'
import type { SncPassThrough, SncSeverity, SncSize } from '../../types'

export type SncMessageVariant = 'outlined' | 'simple'

export type SncMessagePassThroughSections =
  'root' | 'content' | 'icon' | 'text' | 'closeButton' | 'closeIcon'

export interface SncMessageProps {
  /** Уровень важности сообщения. */
  severity?: SncSeverity
  /** Показывать кнопку закрытия сообщения. */
  closable?: boolean
  /** Время автоматического скрытия в миллисекундах. */
  life?: number
  /** Пользовательская иконка сообщения. */
  icon?: Component
  /** Размер сообщения. */
  size?: SncSize
  /** Вариант оформления (outlined или simple без фона/рамки). */
  variant?: SncMessageVariant
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncMessagePassThroughSections, SncMessageProps>
}
