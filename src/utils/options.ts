import { FilterMatchMode } from '../types/common'

export type OptionFieldAccessor<R = unknown> = string | ((option: unknown) => R)

/** Извлекает значение поля из объекта по пути через точку (например, 'user.name'). */
export function resolveFieldData(obj: unknown, path?: string): unknown {
  if (!obj || !path || typeof obj !== 'object') return undefined
  if (path in obj) {
    return (obj as Record<string, unknown>)[path]
  }
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

/** Возвращает отображаемый текст опции. */
export function getOptionLabel(option: unknown, optionLabel?: OptionFieldAccessor<string>): string {
  if (optionLabel) {
    if (typeof optionLabel === 'function') {
      return optionLabel(option) ?? ''
    }
    const val = resolveFieldData(option, optionLabel)
    return val !== undefined && val !== null ? String(val) : ''
  }
  return option !== undefined && option !== null ? String(option) : ''
}

/** Возвращает значение опции (или саму опцию, если optionValue не задан). */
export function getOptionValue(option: unknown, optionValue?: OptionFieldAccessor): unknown {
  if (optionValue) {
    if (typeof optionValue === 'function') {
      return optionValue(option)
    }
    return resolveFieldData(option, optionValue)
  }
  return option
}

/** Проверяет, отключена ли опция. */
export function isOptionDisabled(
  option: unknown,
  optionDisabled?: OptionFieldAccessor<boolean>
): boolean {
  if (!optionDisabled) return false
  if (typeof optionDisabled === 'function') {
    return Boolean(optionDisabled(option))
  }
  return Boolean(resolveFieldData(option, optionDisabled))
}

/** Возвращает заголовок группы опций. */
export function getOptionGroupLabel(
  group: unknown,
  optionGroupLabel?: OptionFieldAccessor<string>
): string {
  return getOptionLabel(group, optionGroupLabel)
}

/** Возвращает массив дочерних опций группы. */
export function getOptionGroupChildren(
  group: unknown,
  optionGroupChildren?: OptionFieldAccessor<unknown[]>
): unknown[] {
  if (!optionGroupChildren) return []
  if (typeof optionGroupChildren === 'function') {
    return optionGroupChildren(group) ?? []
  }
  const val = resolveFieldData(group, optionGroupChildren)
  return Array.isArray(val) ? val : []
}

/** Сравнивает два значения с учётом dataKey и глубокого равенства примитивов/простых объектов. */
export function equalsValue(a: unknown, b: unknown, dataKey?: string): boolean {
  if (Object.is(a, b)) return true
  if (a === null || b === null || a === undefined || b === undefined) return false
  if (dataKey && typeof a === 'object' && typeof b === 'object') {
    return Object.is(resolveFieldData(a, dataKey), resolveFieldData(b, dataKey))
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime()
  }
  return false
}

/** Проверяет соответствие текста фильтру с учётом режима FilterMatchMode. */
export function matchesFilterText(
  candidate: string,
  query: string,
  matchMode: string = FilterMatchMode.CONTAINS
): boolean {
  const haystack = candidate.toLocaleLowerCase()
  const needle = query.trim().toLocaleLowerCase()
  if (!needle) return true

  switch (matchMode) {
    case FilterMatchMode.STARTS_WITH:
      return haystack.startsWith(needle)
    case FilterMatchMode.ENDS_WITH:
      return haystack.endsWith(needle)
    case FilterMatchMode.EQUALS:
      return haystack === needle
    case FilterMatchMode.NOT_EQUALS:
      return haystack !== needle
    case FilterMatchMode.NOT_CONTAINS:
      return !haystack.includes(needle)
    case FilterMatchMode.CONTAINS:
    default:
      return haystack.includes(needle)
  }
}

/** Проверяет, подходит ли опция под строку фильтра. */
export function optionMatchesFilter(
  option: unknown,
  query: string,
  options: {
    optionLabel?: OptionFieldAccessor<string>
    filterFields?: string[]
    filterMatchMode?: string
  }
): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true

  const matchMode = options.filterMatchMode ?? FilterMatchMode.CONTAINS
  if (options.filterFields && options.filterFields.length > 0) {
    return options.filterFields.some((field) => {
      const val = resolveFieldData(option, field)
      return val !== undefined && val !== null && matchesFilterText(String(val), trimmed, matchMode)
    })
  }

  return matchesFilterText(getOptionLabel(option, options.optionLabel), trimmed, matchMode)
}

export interface FlatOptionEntry {
  type: 'group' | 'option'
  key: string
  option: unknown
  label: string
  disabled: boolean
  index: number
  groupIndex?: number
}

/** Преобразует плоский или сгруппированный список опций (с учётом фильтра) в плоский массив для рендера и клавиатуры. */
export function flattenOptions(
  rawOptions: unknown[],
  config: {
    optionLabel?: OptionFieldAccessor<string>
    optionDisabled?: OptionFieldAccessor<boolean>
    optionGroupLabel?: OptionFieldAccessor<string>
    optionGroupChildren?: OptionFieldAccessor<unknown[]>
    filterQuery?: string
    filterFields?: string[]
    filterMatchMode?: string
  }
): FlatOptionEntry[] {
  const entries: FlatOptionEntry[] = []
  const query = config.filterQuery ?? ''

  if (config.optionGroupLabel && config.optionGroupChildren) {
    let optionCounter = 0
    rawOptions.forEach((group, groupIndex) => {
      const children = getOptionGroupChildren(group, config.optionGroupChildren)
      const filteredChildren = query.trim()
        ? children.filter((child) =>
            optionMatchesFilter(child, query, {
              optionLabel: config.optionLabel,
              filterFields: config.filterFields,
              filterMatchMode: config.filterMatchMode
            })
          )
        : children

      if (filteredChildren.length === 0) return

      entries.push({
        type: 'group',
        key: `g-${groupIndex}`,
        option: group,
        label: getOptionGroupLabel(group, config.optionGroupLabel),
        disabled: true,
        index: -1,
        groupIndex
      })

      filteredChildren.forEach((child, childIndex) => {
        entries.push({
          type: 'option',
          key: `g-${groupIndex}-o-${childIndex}`,
          option: child,
          label: getOptionLabel(child, config.optionLabel),
          disabled: isOptionDisabled(child, config.optionDisabled),
          index: optionCounter++,
          groupIndex
        })
      })
    })
    return entries
  }

  const filtered = query.trim()
    ? rawOptions.filter((opt) =>
        optionMatchesFilter(opt, query, {
          optionLabel: config.optionLabel,
          filterFields: config.filterFields,
          filterMatchMode: config.filterMatchMode
        })
      )
    : rawOptions

  filtered.forEach((opt, idx) => {
    entries.push({
      type: 'option',
      key: `o-${idx}`,
      option: opt,
      label: getOptionLabel(opt, config.optionLabel),
      disabled: isOptionDisabled(opt, config.optionDisabled),
      index: idx
    })
  })

  return entries
}
