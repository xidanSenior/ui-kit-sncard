import { isSafePropertyKey } from './security'

/**
 * Безопасно извлекает значение поля объекта по имени, пути через точку ('user.name')
 * или функции-аксессору. Блокирует обход цепочки прототипов (__proto__, constructor, prototype).
 */
export function resolveFieldData(
  data: unknown,
  field?: string | ((item: unknown) => unknown)
): unknown {
  if (data === null || data === undefined || !field) return undefined
  if (typeof field === 'function') {
    return field(data)
  }
  if (typeof data !== 'object') return undefined

  const record = data as Record<string, unknown>
  if (isSafePropertyKey(field) && Object.prototype.hasOwnProperty.call(record, field)) {
    return record[field]
  }

  if (!field.includes('.')) {
    return undefined
  }

  let current: unknown = record
  for (const part of field.split('.')) {
    if (
      !isSafePropertyKey(part) ||
      current === null ||
      current === undefined ||
      typeof current !== 'object' ||
      !Object.prototype.hasOwnProperty.call(current, part)
    ) {
      return undefined
    }
    current = (current as Record<string, unknown>)[part]
  }
  return current
}
