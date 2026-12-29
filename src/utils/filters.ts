import { isAfter, isBefore, isSameDay, isValid, startOfDay } from 'date-fns'
import {
  FilterMatchMode,
  FilterOperator,
  type FilterMatchModeValue,
  type FilterOperatorValue
} from '../types'
import { resolveFieldData } from './object'

export { resolveFieldData }

/** Метаданные множественной сортировки. */
export interface SncSortMeta {
  field: string
  order: 1 | -1 | 0
}

/** Одиночное условие фильтра. */
export interface SncFilterConstraint {
  value: unknown
  matchMode?: FilterMatchModeValue | string
}

/** Составной фильтр с логическим оператором AND / OR. */
export interface SncFilterOperatorMeta {
  operator: FilterOperatorValue
  constraints: SncFilterConstraint[]
}

/** Запись в словаре фильтров таблицы. */
export type SncFilterMetaEntry = SncFilterConstraint | SncFilterOperatorMeta

/** Словарь фильтров таблицы (совместим с PrimeVue DataTable filters). */
export type SncDataTableFilters = Record<string, SncFilterMetaEntry>

function toDateValue(val: unknown): Date | null {
  if (val instanceof Date) return isValid(val) ? val : null
  if (typeof val === 'string' || typeof val === 'number') {
    const parsed = new Date(val)
    return isValid(parsed) ? parsed : null
  }
  return null
}

function toNumericValue(val: unknown): number | null {
  if (val === undefined || val === null || val === '' || typeof val === 'boolean') return null
  const num = Number(val)
  return Number.isFinite(num) ? num : null
}

function isEmptyConstraint(val: unknown): boolean {
  if (val === undefined || val === null || val === '') return true
  if (Array.isArray(val) && val.length === 0) return true
  return false
}

/** Проверяет соответствие одного значения правилу FilterMatchMode. */
export function matchFilterValue(
  value: unknown,
  filterValue: unknown,
  matchMode: string = FilterMatchMode.CONTAINS
): boolean {
  if (isEmptyConstraint(filterValue)) return true

  switch (matchMode) {
    case FilterMatchMode.STARTS_WITH: {
      if (value === undefined || value === null) return false
      return String(value).toLowerCase().startsWith(String(filterValue).toLowerCase())
    }
    case FilterMatchMode.CONTAINS: {
      if (value === undefined || value === null) return false
      return String(value).toLowerCase().includes(String(filterValue).toLowerCase())
    }
    case FilterMatchMode.NOT_CONTAINS: {
      if (value === undefined || value === null) return true
      return !String(value).toLowerCase().includes(String(filterValue).toLowerCase())
    }
    case FilterMatchMode.ENDS_WITH: {
      if (value === undefined || value === null) return false
      return String(value).toLowerCase().endsWith(String(filterValue).toLowerCase())
    }
    case FilterMatchMode.EQUALS: {
      if (value === undefined || value === null) return false
      if (value instanceof Date && filterValue instanceof Date) {
        return value.getTime() === filterValue.getTime()
      }
      if (typeof value === 'boolean' || typeof filterValue === 'boolean') {
        return value === filterValue
      }
      if (typeof value === 'number' && typeof filterValue === 'number') {
        return value === filterValue
      }
      return String(value).toLowerCase() === String(filterValue).toLowerCase()
    }
    case FilterMatchMode.NOT_EQUALS: {
      return !matchFilterValue(value, filterValue, FilterMatchMode.EQUALS)
    }
    case FilterMatchMode.IN: {
      if (!Array.isArray(filterValue)) return true
      if (filterValue.length === 0) return true
      return filterValue.some((item) => matchFilterValue(value, item, FilterMatchMode.EQUALS))
    }
    case FilterMatchMode.LESS_THAN: {
      if (value === undefined || value === null) return false
      if (value instanceof Date || filterValue instanceof Date) {
        const a = toDateValue(value)
        const b = toDateValue(filterValue)
        return Boolean(a && b && a.getTime() < b.getTime())
      }
      const a = toNumericValue(value)
      const b = toNumericValue(filterValue)
      return a !== null && b !== null && a < b
    }
    case FilterMatchMode.LESS_THAN_OR_EQUAL_TO: {
      if (value === undefined || value === null) return false
      if (value instanceof Date || filterValue instanceof Date) {
        const a = toDateValue(value)
        const b = toDateValue(filterValue)
        return Boolean(a && b && a.getTime() <= b.getTime())
      }
      const a = toNumericValue(value)
      const b = toNumericValue(filterValue)
      return a !== null && b !== null && a <= b
    }
    case FilterMatchMode.GREATER_THAN: {
      if (value === undefined || value === null) return false
      if (value instanceof Date || filterValue instanceof Date) {
        const a = toDateValue(value)
        const b = toDateValue(filterValue)
        return Boolean(a && b && a.getTime() > b.getTime())
      }
      const a = toNumericValue(value)
      const b = toNumericValue(filterValue)
      return a !== null && b !== null && a > b
    }
    case FilterMatchMode.GREATER_THAN_OR_EQUAL_TO: {
      if (value === undefined || value === null) return false
      if (value instanceof Date || filterValue instanceof Date) {
        const a = toDateValue(value)
        const b = toDateValue(filterValue)
        return Boolean(a && b && a.getTime() >= b.getTime())
      }
      const a = toNumericValue(value)
      const b = toNumericValue(filterValue)
      return a !== null && b !== null && a >= b
    }
    case FilterMatchMode.BETWEEN: {
      if (!Array.isArray(filterValue) || filterValue.length < 2) return true
      const [min, max] = filterValue
      if (isEmptyConstraint(min) && isEmptyConstraint(max)) return true
      const gteMin = isEmptyConstraint(min)
        ? true
        : matchFilterValue(value, min, FilterMatchMode.GREATER_THAN_OR_EQUAL_TO)
      const lteMax = isEmptyConstraint(max)
        ? true
        : matchFilterValue(value, max, FilterMatchMode.LESS_THAN_OR_EQUAL_TO)
      return gteMin && lteMax
    }
    case FilterMatchMode.DATE_IS: {
      const a = toDateValue(value)
      const b = toDateValue(filterValue)
      return Boolean(a && b && isSameDay(a, b))
    }
    case FilterMatchMode.DATE_IS_NOT: {
      const a = toDateValue(value)
      const b = toDateValue(filterValue)
      return Boolean(a && b && !isSameDay(a, b))
    }
    case FilterMatchMode.DATE_BEFORE: {
      const a = toDateValue(value)
      const b = toDateValue(filterValue)
      return Boolean(a && b && isBefore(startOfDay(a), startOfDay(b)))
    }
    case FilterMatchMode.DATE_AFTER: {
      const a = toDateValue(value)
      const b = toDateValue(filterValue)
      return Boolean(a && b && isAfter(startOfDay(a), startOfDay(b)))
    }
    default: {
      if (value === undefined || value === null) return false
      return String(value).toLowerCase().includes(String(filterValue).toLowerCase())
    }
  }
}

export function isOperatorFilter(entry: SncFilterMetaEntry): entry is SncFilterOperatorMeta {
  return 'constraints' in entry && Array.isArray(entry.constraints)
}

/** Проверяет значение по простому или составному (operator + constraints) фильтру. */
export function matchesFilterMeta(value: unknown, entry: SncFilterMetaEntry): boolean {
  if (isOperatorFilter(entry)) {
    const activeConstraints = entry.constraints.filter((c) => !isEmptyConstraint(c.value))
    if (activeConstraints.length === 0) return true
    if (entry.operator === FilterOperator.OR) {
      return activeConstraints.some((c) => matchFilterValue(value, c.value, c.matchMode))
    }
    return activeConstraints.every((c) => matchFilterValue(value, c.value, c.matchMode))
  }
  return matchFilterValue(value, entry.value, entry.matchMode)
}

/** Проверяет, проходит ли одна запись набор фильтров таблицы (включая global). */
export function matchesRecordFilters(
  record: unknown,
  filters?: SncDataTableFilters,
  globalFilterFields?: string[]
): boolean {
  if (!filters) return true

  for (const [field, entry] of Object.entries(filters)) {
    if (!entry) continue

    if (field === 'global') {
      const globalConstraint = isOperatorFilter(entry) ? entry.constraints[0] : entry
      if (!globalConstraint || isEmptyConstraint(globalConstraint.value)) continue
      const fields =
        globalFilterFields && globalFilterFields.length > 0
          ? globalFilterFields
          : record && typeof record === 'object'
            ? Object.keys(record as Record<string, unknown>)
            : []
      const matchedGlobal = fields.some((f) =>
        matchFilterValue(
          resolveFieldData(record, f),
          globalConstraint.value,
          globalConstraint.matchMode ?? FilterMatchMode.CONTAINS
        )
      )
      if (!matchedGlobal) return false
      continue
    }

    const fieldVal = resolveFieldData(record, field)
    if (!matchesFilterMeta(fieldVal, entry)) {
      return false
    }
  }

  return true
}

/** Фильтрует массив записей по словарю фильтров. */
export function filterRecords<T>(
  records: T[],
  filters?: SncDataTableFilters,
  globalFilterFields?: string[]
): T[] {
  if (!filters || Object.keys(filters).length === 0) return records
  return records.filter((item) => matchesRecordFilters(item, filters, globalFilterFields))
}

/** Сравнивает два значения с учётом типов (числа, даты, строки, null/undefined). */
export function compareValues(a: unknown, b: unknown, order: number = 1): number {
  const dir = order < 0 ? -1 : 1
  if (a === b) return 0
  if (a === null || a === undefined) return -1 * dir
  if (b === null || b === undefined) return 1 * dir

  if (a instanceof Date && b instanceof Date) {
    return (a.getTime() - b.getTime()) * dir
  }
  if (typeof a === 'number' && typeof b === 'number') {
    const aNaN = Number.isNaN(a)
    const bNaN = Number.isNaN(b)
    if (aNaN && bNaN) return 0
    if (aNaN) return -1 * dir
    if (bNaN) return 1 * dir
    return (a - b) * dir
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return (Number(a) - Number(b)) * dir
  }

  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }) * dir
}

/** Сортирует массив записей по одиночному полю или массиву multiSortMeta. */
export function sortRecords<T>(
  records: T[],
  sortField?: string | ((item: unknown) => unknown),
  sortOrder?: number | null,
  multiSortMeta?: SncSortMeta[] | null
): T[] {
  if (multiSortMeta && multiSortMeta.length > 0) {
    const activeMeta = multiSortMeta.filter((m) => m.field && m.order !== 0)
    if (activeMeta.length === 0) return records
    return [...records].sort((rowA, rowB) => {
      for (const meta of activeMeta) {
        const res = compareValues(
          resolveFieldData(rowA, meta.field),
          resolveFieldData(rowB, meta.field),
          meta.order
        )
        if (res !== 0) return res
      }
      return 0
    })
  }

  if (!sortField || !sortOrder) return records
  return [...records].sort((rowA, rowB) =>
    compareValues(resolveFieldData(rowA, sortField), resolveFieldData(rowB, sortField), sortOrder)
  )
}
