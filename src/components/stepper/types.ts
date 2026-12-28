import type { Component } from 'vue'
import type { SncPassThrough } from '../../types'

export type SncStepperValue = string | number

export type SncStepperPassThroughSections = 'root'

export interface SncStepperProps {
  /** Значение активного шага (v-model:value). */
  value?: SncStepperValue
  /** Линейный режим: запрещает переключение кликом по заголовкам шагов (переход только через activateCallback). */
  linear?: boolean
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncStepperPassThroughSections, SncStepperProps>
}

export type SncStepListPassThroughSections = 'root'

export interface SncStepListProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncStepListPassThroughSections, SncStepListProps>
}

export type SncStepPassThroughSections = 'root' | 'header' | 'number' | 'title' | 'separator'

export interface SncStepProps {
  /** Уникальное значение шага. */
  value: SncStepperValue
  /** Отключить шаг. */
  disabled?: boolean
  /** Полиморфный тег или компонент (по умолчанию 'div'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncStepPassThroughSections, SncStepProps>
}

export type SncStepPanelsPassThroughSections = 'root'

export interface SncStepPanelsProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncStepPanelsPassThroughSections, SncStepPanelsProps>
}

export type SncStepPanelPassThroughSections = 'root'

export interface SncStepPanelProps {
  /** Значение шага, которому соответствует панель. */
  value: SncStepperValue
  /** Полиморфный тег или компонент (по умолчанию 'div'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncStepPanelPassThroughSections, SncStepPanelProps>
}
