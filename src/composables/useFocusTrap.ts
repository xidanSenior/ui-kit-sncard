import { nextTick, onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])'
].join(',')

let nextFocusTrapId = 1
const focusTrapStack: number[] = []

function isElementVisible(el: HTMLElement, stopAt: HTMLElement): boolean {
  let current: HTMLElement | null = el
  while (current && current !== stopAt.parentElement) {
    const style = window.getComputedStyle(current)
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false
    }
    if (current.hasAttribute('inert')) {
      return false
    }
    current = current.parentElement
  }
  return true
}

/** Возвращает список видимых фокусируемых элементов внутри контейнера. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false
    }
    return isElementVisible(el, container)
  })
}

export interface UseFocusTrapOptions {
  /** Автоматически фокусировать первый элемент при активации (по умолчанию true). */
  autoFocus?: boolean
  /** Возвращать фокус на исходный элемент при закрытии (по умолчанию true). */
  restoreFocus?: boolean
}

/**
 * Удерживает клавиатурный фокус (Tab / Shift+Tab) внутри контейнера
 * и возвращает фокус на элемент-триггер после закрытия оверлея.
 */
export function useFocusTrap(
  containerRef: MaybeRefOrGetter<HTMLElement | null | undefined>,
  active: MaybeRefOrGetter<boolean>,
  options: UseFocusTrapOptions = {}
): { activate: () => Promise<void>; deactivate: () => void } {
  const { autoFocus = true, restoreFocus = true } = options

  let previousFocusedElement: HTMLElement | null = null
  let isActive = false
  let trapId: number | null = null

  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return
    if (trapId === null || focusTrapStack[focusTrapStack.length - 1] !== trapId) return

    const container = toValue(containerRef)
    if (!container) return

    const focusables = getFocusableElements(container)
    if (focusables.length === 0) {
      event.preventDefault()
      container.focus()
      return
    }

    const first = focusables[0]!
    const last = focusables[focusables.length - 1]!
    const current = document.activeElement as HTMLElement | null

    if (event.shiftKey) {
      if (!current || current === first || !container.contains(current)) {
        event.preventDefault()
        last.focus()
      }
    } else if (!current || current === last || !container.contains(current)) {
      event.preventDefault()
      first.focus()
    }
  }

  async function activate(): Promise<void> {
    if (typeof document === 'undefined' || isActive) return

    previousFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    isActive = true
    trapId = nextFocusTrapId++
    focusTrapStack.push(trapId)

    document.addEventListener('keydown', onKeydown)

    if (autoFocus) {
      await nextTick()
      if (!isActive) return
      const container = toValue(containerRef)
      if (!container) return

      const focusables = getFocusableElements(container)
      if (focusables.length > 0) {
        focusables[0]!.focus()
      } else {
        if (!container.hasAttribute('tabindex')) {
          container.setAttribute('tabindex', '-1')
        }
        container.focus()
      }
    }
  }

  function deactivate(): void {
    if (typeof document === 'undefined' || !isActive) return

    isActive = false
    if (trapId !== null) {
      const idx = focusTrapStack.indexOf(trapId)
      if (idx !== -1) focusTrapStack.splice(idx, 1)
      trapId = null
    }
    document.removeEventListener('keydown', onKeydown)

    if (restoreFocus && previousFocusedElement && previousFocusedElement.isConnected) {
      previousFocusedElement.focus()
    }
    previousFocusedElement = null
  }

  watch(
    () => toValue(active),
    (enabled) => {
      if (enabled) {
        void activate()
      } else {
        deactivate()
      }
    },
    { immediate: true }
  )

  onScopeDispose(deactivate)

  return {
    activate,
    deactivate
  }
}
