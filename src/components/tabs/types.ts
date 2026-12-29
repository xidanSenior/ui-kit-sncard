import type { Component } from 'vue'
import type { SncPassThrough } from '../../types'

export type SncTabsValue = string | number

export type SncTabsPassThroughSections = 'root'

export interface SncTabsProps {
  /** Значение активной вкладки (v-model:value). */
  value?: SncTabsValue
  /** Включить горизонтальную прокрутку списка вкладок с кнопками навигации. */
  scrollable?: boolean
  /** Монтировать содержимое неактивных панелей лениво (только при активации). */
  lazy?: boolean
  /** Сохранять смонтированное содержимое скрытых панелей после первого открытия при lazy=true. */
  keepAlive?: boolean
  /** Показывать стрелки прокрутки при scrollable=true. */
  showNavigators?: boolean
  /** Активировать вкладку автоматически при перемещении фокуса стрелками. */
  selectOnFocus?: boolean
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabsPassThroughSections, SncTabsProps>
}

export type SncTabListPassThroughSections =
  'root' | 'prevButton' | 'content' | 'tabList' | 'activeBar' | 'nextButton'

export interface SncTabListProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabListPassThroughSections, SncTabListProps>
}

export type SncTabPassThroughSections = 'root'

export interface SncTabProps {
  /** Уникальное значение вкладки. */
  value: SncTabsValue
  /** Отключённое состояние вкладки. */
  disabled?: boolean
  /** Полиморфный тег или компонент (по умолчанию 'button'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabPassThroughSections, SncTabProps>
}

export type SncTabPanelsPassThroughSections = 'root'

export interface SncTabPanelsProps {
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabPanelsPassThroughSections, SncTabPanelsProps>
}

export type SncTabPanelPassThroughSections = 'root'

export interface SncTabPanelProps {
  /** Значение вкладки, которой соответствует панель. */
  value: SncTabsValue
  /** Полиморфный тег или компонент (по умолчанию 'div'). */
  as?: string | Component
  /** PassThrough-атрибуты внутренних секций. */
  pt?: SncPassThrough<SncTabPanelPassThroughSections, SncTabPanelProps>
}
