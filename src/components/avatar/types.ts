import type { Component } from 'vue'
import type { SncPassThrough } from '../../types'

export type SncAvatarSize = 'normal' | 'large' | 'xlarge'
export type SncAvatarShape = 'square' | 'circle'
export type SncAvatarPassThroughSections = 'root' | 'label' | 'icon' | 'image'

export interface SncAvatarProps {
  /** Инициалы или текст внутри аватара. */
  label?: string
  /** Компонент иконки из ui-kit-sncard/icons. */
  icon?: Component
  /** URL изображения аватара. */
  image?: string
  /** Размер аватара. */
  size?: SncAvatarSize
  /** Форма аватара. */
  shape?: SncAvatarShape
  /** Доступная метка aria-label. */
  ariaLabel?: string
  /** Ссылка на элемент-метку aria-labelledby. */
  ariaLabelledby?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAvatarPassThroughSections, SncAvatarProps>
}
