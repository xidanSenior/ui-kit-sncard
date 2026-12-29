import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'

interface EscapeEntry {
  id: number
  handler: (event: KeyboardEvent) => void
}

let nextEscapeId = 1
const escapeStack: EscapeEntry[] = []
let isListening = false

function handleGlobalKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || escapeStack.length === 0) return
  const top = escapeStack[escapeStack.length - 1]
  if (top) {
    top.handler(event)
  }
}

function syncListener(): void {
  if (typeof document === 'undefined') return

  if (escapeStack.length > 0 && !isListening) {
    document.addEventListener('keydown', handleGlobalKeydown)
    isListening = true
  } else if (escapeStack.length === 0 && isListening) {
    document.removeEventListener('keydown', handleGlobalKeydown)
    isListening = false
  }
}

/** Сбрасывает глобальный стек обработчиков Escape (для тестов). */
export function resetEscapeStack(): void {
  escapeStack.length = 0
  syncListener()
}

/**
 * Регистрирует обработчик закрытия по Escape в глобальном стеке.
 * Нажатие Escape вызывает только обработчик верхнего активного оверлея.
 */
export function useEscapeStack(
  enabled: MaybeRefOrGetter<boolean>,
  onEscape: (event: KeyboardEvent) => void
): { unregister: () => void } {
  let entryId: number | null = null

  function register(): void {
    if (typeof document === 'undefined' || entryId !== null) return
    entryId = nextEscapeId++
    escapeStack.push({ id: entryId, handler: onEscape })
    syncListener()
  }

  function unregister(): void {
    if (entryId === null) return
    const index = escapeStack.findIndex((item) => item.id === entryId)
    if (index !== -1) {
      escapeStack.splice(index, 1)
    }
    entryId = null
    syncListener()
  }

  watch(
    () => toValue(enabled),
    (active) => {
      if (active) {
        register()
      } else {
        unregister()
      }
    },
    { immediate: true }
  )

  onScopeDispose(unregister)

  return {
    unregister
  }
}
