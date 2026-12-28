import { onScopeDispose, toValue, watch, type MaybeRefOrGetter } from 'vue'

let lockCount = 0
let savedOverflow = ''

function lockScroll(): void {
  if (typeof document === 'undefined') return
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  lockCount += 1
}

function unlockScroll(): void {
  if (typeof document === 'undefined' || lockCount === 0) return
  lockCount -= 1
  if (lockCount === 0) {
    document.body.style.overflow = savedOverflow
  }
}

/**
 * Управляет блокировкой прокрутки body с подсчётом ссылок для вложенных оверлеев.
 */
export function useScrollLock(locked: MaybeRefOrGetter<boolean>): void {
  let isLocked = false

  function update(next: boolean): void {
    if (next && !isLocked) {
      isLocked = true
      lockScroll()
    } else if (!next && isLocked) {
      isLocked = false
      unlockScroll()
    }
  }

  watch(() => toValue(locked), update, { immediate: true })
  onScopeDispose(() => update(false))
}
