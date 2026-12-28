import type { Component } from 'vue'
import type { SncPassThrough, SncSeverity, SncSize } from '../../types'

export type SncButtonIconPos = 'left' | 'right' | 'top' | 'bottom'
export type SncButtonVariant = 'outlined' | 'text' | 'link'

export type SncButtonPassThroughSections = 'root' | 'loadingIcon' | 'icon' | 'label' | 'badge'

export interface SncButtonProps {
  /** Текст кнопки. */
  label?: string
  /** Компонент иконки из ui-kit-sncard/icons. */
  icon?: Component
  /** Расположение иконки относительно текста. */
  iconPos?: SncButtonIconPos
  /** Цветовая роль кнопки. */
  severity?: SncSeverity
  /** Вариант оформления (альтернатива булевым outlined/text/link). */
  variant?: SncButtonVariant
  /** Контурный вариант без заливки. */
  outlined?: boolean
  /** Текстовый вариант без рамки и фона. */
  text?: boolean
  /** Оформление в виде ссылки. */
  link?: boolean
  /** Скругление в форме «таблетки» (border-radius: full). */
  rounded?: boolean
  /** Тень для приподнятой кнопки. */
  raised?: boolean
  /** Упрощённый нейтральный стиль (plain). */
  plain?: boolean
  /** Размер кнопки. */
  size?: SncSize
  /** Состояние загрузки с индикатором и блокировкой кликов. */
  loading?: boolean
  /** Кастомная иконка загрузки. */
  loadingIcon?: Component
  /** Текст встроенного бейджа. */
  badge?: string | number
  /** Цветовая роль встроенного бейджа. */
  badgeSeverity?: SncSeverity
  /** Растянуть кнопку на 100% ширины контейнера. */
  fluid?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Полиморфный тег или компонент (например, 'a' или RouterLink). */
  as?: string | Component
  /** HTML-атрибут type (применяется когда as === 'button'). */
  type?: 'button' | 'submit' | 'reset'
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncButtonPassThroughSections, SncButtonProps>
}
