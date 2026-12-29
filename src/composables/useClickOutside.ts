import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'

export type ClickOutsideTarget = MaybeRefOrGetter<HTMLElement | null | undefined>

export interface UseClickOutsideOptions {
  /** Элементы, клики по которым не считаются «внешними» (например, кнопка-триггер). */
  ignore?: ClickOutsideTarget[]
  /** Реактивный флаг активности слушателя (по умолчанию true). */
  enabled?: MaybeRefOrGetter<boolean>
  /** Использовать фазу capture (по умолчанию true). */
  capture?: boolean
}

function isTargetMatched(event: Event, targets: ClickOutsideTarget[]): boolean {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : []
  const eventTarget = event.target as Node | null

  return targets.some((target) => {
    const el = toValue(target)
    if (!el || typeof el.contains !== 'function') return false
    if (path.length > 0 && path.includes(el)) return true
    return eventTarget !== null && (el === eventTarget || el.contains(eventTarget))
  })
}

/**
 * Вызывает обработчик при клике вне указанного элемента (или списка элементов).
 */
export function useClickOutside(
  target: ClickOutsideTarget | ClickOutsideTarget[],
  handler: (event: PointerEvent) => void,
  options: UseClickOutsideOptions = {}
): { stop: () => void } {
  const { ignore = [], enabled = true, capture = true } = options
  const targets = Array.isArray(target) ? target : [target]
  let isListening = false

  function onPointerDown(event: PointerEvent): void {
    if (isTargetMatched(event, targets)) return
    if (ignore.length > 0 && isTargetMatched(event, ignore)) return
    handler(event)
  }

  function start(): void {
    if (typeof document === 'undefined' || isListening) return
    document.addEventListener('pointerdown', onPointerDown, { capture })
    isListening = true
  }

  function stop(): void {
    if (typeof document === 'undefined' || !isListening) return
    document.removeEventListener('pointerdown', onPointerDown, { capture })
    isListening = false
  }

  watch(
    () => toValue(enabled),
    (active) => {
      if (active) {
        start()
      } else {
        stop()
      }
    },
    { immediate: true }
  )

  onScopeDispose(stop)

  return {
    stop
  }
}
