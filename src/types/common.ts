import type { Component, HTMLAttributes, StyleValue } from 'vue'

/** Рекурсивно делает все поля объекта опциональными. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Array<infer U>
    ? Array<U>
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K]
}

/** Стандартные уровни важности (совместимы с PrimeVue 4). */
export type SncSeverity = 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'

/** Стандартные размеры компонентов. */
export type SncSize = 'small' | 'large'

/** Варианты визуального оформления. */
export type SncVariant = 'outlined' | 'text' | 'filled'

/** Режимы сопоставления фильтров таблиц (1-в-1 с PrimeVue FilterMatchMode). */
export const FilterMatchMode = {
  STARTS_WITH: 'startsWith',
  CONTAINS: 'contains',
  NOT_CONTAINS: 'notContains',
  ENDS_WITH: 'endsWith',
  EQUALS: 'equals',
  NOT_EQUALS: 'notEquals',
  IN: 'in',
  LESS_THAN: 'lt',
  LESS_THAN_OR_EQUAL_TO: 'lte',
  GREATER_THAN: 'gt',
  GREATER_THAN_OR_EQUAL_TO: 'gte',
  BETWEEN: 'between',
  DATE_IS: 'dateIs',
  DATE_IS_NOT: 'dateIsNot',
  DATE_BEFORE: 'dateBefore',
  DATE_AFTER: 'dateAfter'
} as const

export type FilterMatchModeValue = (typeof FilterMatchMode)[keyof typeof FilterMatchMode]

/** Логические операторы объединения фильтров (1-в-1 с PrimeVue FilterOperator). */
export const FilterOperator = {
  AND: 'and',
  OR: 'or'
} as const

export type FilterOperatorValue = (typeof FilterOperator)[keyof typeof FilterOperator]

/** Событие выбора пункта меню. */
export interface SncMenuItemCommandEvent {
  originalEvent: Event
  item: SncMenuItem
}

/** Элемент меню (совместим с PrimeVue MenuItem). */
export interface SncMenuItem {
  key?: string
  label?: string | ((...args: unknown[]) => string)
  icon?: Component
  command?: (event: SncMenuItemCommandEvent) => void
  url?: string
  items?: SncMenuItem[]
  disabled?: boolean | ((...args: unknown[]) => boolean)
  visible?: boolean | ((...args: unknown[]) => boolean)
  target?: string
  rel?: string
  separator?: boolean
  style?: StyleValue
  class?: HTMLAttributes['class']
  route?: string | Record<string, unknown>
  [key: string]: unknown
}

/** Узел дерева для SncTree / SncTreeTable / SncTreeSelect. */
export interface SncTreeNode<T = unknown> {
  key: string
  label?: string
  data?: T
  type?: string
  icon?: Component
  children?: SncTreeNode<T>[]
  style?: StyleValue
  styleClass?: string
  selectable?: boolean
  leaf?: boolean
  loading?: boolean
  [key: string]: unknown
}

/** Объект HTML-атрибутов, передаваемый в секцию PassThrough. */
export interface SncPassThroughObject {
  class?: HTMLAttributes['class']
  style?: StyleValue
  [key: string]: unknown
}

/** Контекст, передаваемый в функциональные секции PassThrough. */
export interface SncPassThroughContext<P = Record<string, unknown>, S = Record<string, unknown>> {
  props: P
  state: S
  context: Record<string, unknown>
}

/** Значение отдельной секции PassThrough (строка-класс, объект атрибутов или функция). */
export type SncPassThroughSection<P = Record<string, unknown>, S = Record<string, unknown>> =
  | string
  | SncPassThroughObject
  | ((ctx: SncPassThroughContext<P, S>) => SncPassThroughObject | string | undefined)
  | undefined

/** Контракт пропа pt для компонента с заданным набором секций. */
export type SncPassThrough<
  SectionKeys extends string = string,
  P = Record<string, unknown>,
  S = Record<string, unknown>
> = Partial<Record<SectionKeys, SncPassThroughSection<P, S>>>

/** Глобальная карта PassThrough-переопределений в конфиге SncUI. */
export type SncGlobalPassThrough = Record<string, SncPassThrough<string>>
