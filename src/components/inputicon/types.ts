import type { Component } from 'vue'
import type { SncPassThrough } from '../../types/common'

export type SncInputIconPassThroughSections = 'root'

export interface SncInputIconProps {
  /** Компонент иконки из ui-kit-sncard/icons. */
  icon?: Component
  /** Включить анимацию вращения иконки. */
  spin?: boolean
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncInputIconPassThroughSections, SncInputIconProps>
}
