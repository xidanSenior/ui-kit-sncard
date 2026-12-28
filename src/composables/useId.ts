import { getCurrentInstance, useId as vueUseId } from 'vue'

let fallbackCounter = 0

/**
 * Генерирует стабильный уникальный ARIA-идентификатор с префиксом snc-.
 * Внутри компонента использует встроенный SSR-безопасный useId() из Vue 3.5+.
 */
export function useId(customId?: string, prefix = 'snc'): string {
  if (customId) return customId

  if (getCurrentInstance()) {
    const rawId = vueUseId()
    return `${prefix}-${rawId}`
  }

  fallbackCounter += 1
  return `${prefix}-${fallbackCounter}`
}
