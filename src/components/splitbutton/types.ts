import type { Component } from 'vue'
import type { SncMenuItem, SncPassThrough, SncSeverity, SncSize } from '../../types'

export type SncSplitButtonPassThroughSections = 'root' | 'pcButton' | 'pcDropdown' | 'pcMenu'

export interface SncSplitButtonProps {
  /** Текст основной кнопки. */
  label?: string
  /** Иконка основной кнопки. */
  icon?: Component
  /** Пункты выпадающего меню. */
  model?: SncMenuItem[]
  /** Цветовая роль кнопки. */
  severity?: SncSeverity
  /** Размер кнопки. */
  size?: SncSize
  /** Контурный стиль. */
  outlined?: boolean
  /** Текстовый стиль без рамки. */
  text?: boolean
  /** Скругление «таблетка». */
  rounded?: boolean
  /** Тень приподнятой кнопки. */
  raised?: boolean
  /** Упрощённый стиль. */
  plain?: boolean
  /** Отключённое состояние. */
  disabled?: boolean
  /** Состояние загрузки. */
  loading?: boolean
  /** Кастомная иконка раскрытия меню. */
  dropdownIcon?: Component
  /** Контейнер Teleport для выпадающего меню. */
  appendTo?: string | HTMLElement
  /** ARIA-метка кнопки раскрытия меню. */
  menuButtonAriaLabel?: string
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncSplitButtonPassThroughSections, SncSplitButtonProps>
}
