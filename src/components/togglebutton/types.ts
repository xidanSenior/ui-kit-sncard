import type { Component } from 'vue'
import type { SncPassThrough, SncSize } from '../../types/common'

export type SncToggleButtonPassThroughSections = 'root' | 'content' | 'icon' | 'label'

export interface SncToggleButtonProps {
  /** Состояние кнопки-переключателя (v-model). */
  modelValue?: boolean
  /** Текст в активном состоянии (по умолчанию из локали). */
  onLabel?: string
  /** Текст в неактивном состоянии (по умолчанию из локали). */
  offLabel?: string
  /** Иконка в активном состоянии. */
  onIcon?: Component
  /** Иконка в неактивном состоянии. */
  offIcon?: Component
  /** Расположение иконки относительно текста. */
  iconPos?: 'left' | 'right'
  /** Размер кнопки. */
  size?: SncSize
  /** Состояние ошибки валидации. */
  invalid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Режим только для чтения. */
  readonly?: boolean
  /** Растягивать кнопку на всю ширину. */
  fluid?: boolean
  /** ARIA-метка кнопки. */
  ariaLabel?: string
  /** ID элемента, описывающего кнопку. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты для внутренних элементов. */
  pt?: SncPassThrough<SncToggleButtonPassThroughSections, SncToggleButtonProps>
}
