import type { Component } from 'vue'
import type { SncPassThrough, SncSeverity } from '../../types'

export type SncTagPassThroughSections = 'root' | 'icon' | 'label'

export interface SncTagProps {
  /** Текст внутри тега. */
  value?: string | number
  /** Цветовая роль тега. */
  severity?: SncSeverity
  /** Скругление в виде «таблетки». */
  rounded?: boolean
  /** Компонент иконки из ui-kit-sncard/icons. */
  icon?: Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTagPassThroughSections, SncTagProps>
}
