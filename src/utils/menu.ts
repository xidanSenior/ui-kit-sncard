import type { SncMenuItem } from '../types'
import { resolveLinkRel, sanitizeUrl } from './security'

/** Возвращает вычисленный текст пункта меню. */
export function resolveMenuLabel(item: SncMenuItem): string {
  if (typeof item.label === 'function') {
    return item.label()
  }
  return item.label ?? ''
}

/** Проверяет, отключён ли пункт меню. */
export function isMenuItemDisabled(item: SncMenuItem): boolean {
  if (typeof item.disabled === 'function') {
    return Boolean(item.disabled())
  }
  return Boolean(item.disabled)
}

/** Возвращает безопасный href для пункта меню (или undefined, если пункт отключён или URL небезопасен). */
export function resolveMenuItemHref(item: SncMenuItem): string | undefined {
  if (isMenuItemDisabled(item)) return undefined
  return sanitizeUrl(item.url)
}

/** Возвращает безопасный rel для ссылки пункта меню (noopener noreferrer при target="_blank"). */
export function resolveMenuItemRel(item: SncMenuItem): string | undefined {
  const customRel = typeof item.rel === 'string' ? item.rel : undefined
  return resolveLinkRel(item.target, customRel)
}

/** Проверяет, видим ли пункт меню (по умолчанию true). */
export function isMenuItemVisible(item: SncMenuItem): boolean {
  if (item.visible === undefined) return true
  if (typeof item.visible === 'function') {
    return Boolean(item.visible())
  }
  return Boolean(item.visible)
}

/** Возвращает только видимые элементы массива меню. */
export function filterVisibleMenuItems(items?: SncMenuItem[]): SncMenuItem[] {
  if (!items || items.length === 0) return []
  return items.filter((item) => isMenuItemVisible(item))
}

/** Возвращает стабильный ключ пункта меню для v-for. */
export function getMenuItemKey(item: SncMenuItem, index: number): string {
  if (item.key !== undefined) return item.key
  const label = resolveMenuLabel(item)
  return label ? `${label}-${index}` : `item-${index}`
}
