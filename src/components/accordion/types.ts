import type { Component } from 'vue'
import type { SncPassThrough } from '../../types'

export type SncAccordionValue = string | number
export type SncAccordionModelValue = SncAccordionValue | SncAccordionValue[] | null | undefined

export interface SncAccordionTabEvent {
  originalEvent: Event
  index: SncAccordionValue
}

export type SncAccordionPassThroughSections = 'root'

export interface SncAccordionProps {
  /** Значение активной панели или массив значений при multiple=true (v-model:value). */
  value?: SncAccordionModelValue
  /** Разрешить одновременное раскрытие нескольких панелей. */
  multiple?: boolean
  /** Лениво монтировать содержимое закрытых панелей. */
  lazy?: boolean
  /** Сохранять смонтированное содержимое закрытых панелей после первого открытия при lazy=true. */
  keepAlive?: boolean
  /** Иконка закрытого состояния. */
  expandIcon?: Component
  /** Иконка открытого состояния. */
  collapseIcon?: Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAccordionPassThroughSections, SncAccordionProps>
}

export type SncAccordionPanelPassThroughSections = 'root'

export interface SncAccordionPanelProps {
  /** Уникальное значение панели аккордеона. */
  value: SncAccordionValue
  /** Отключить панель. */
  disabled?: boolean
  /** Полиморфный тег или компонент (по умолчанию 'div'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAccordionPanelPassThroughSections, SncAccordionPanelProps>
}

export type SncAccordionHeaderPassThroughSections = 'root' | 'toggleIcon'

export interface SncAccordionHeaderProps {
  /** Полиморфный тег или компонент (по умолчанию 'button'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAccordionHeaderPassThroughSections, SncAccordionHeaderProps>
}

export type SncAccordionContentPassThroughSections = 'root' | 'content'

export interface SncAccordionContentProps {
  /** Полиморфный тег или компонент (по умолчанию 'div'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAccordionContentPassThroughSections, SncAccordionContentProps>
}

export type SncAccordionTabPassThroughSections = 'root' | 'header' | 'content'

export interface SncAccordionTabProps {
  /** Заголовок вкладки (упрощённая совместимость с PrimeVue 3 AccordionTab). */
  header?: string
  /** Уникальное значение панели (если не задано, назначается автоматически по порядку). */
  value?: SncAccordionValue
  /** Отключить вкладку. */
  disabled?: boolean
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncAccordionTabPassThroughSections, SncAccordionTabProps>
}
