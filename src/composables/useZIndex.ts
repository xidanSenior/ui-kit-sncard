import { onScopeDispose, readonly, ref, type Ref } from 'vue'
import { DEFAULT_Z_INDEX, useSncUI } from '../config/plugin'
import type { SncZIndexGroup } from '../config/types'

interface ZIndexEntry {
  id: number
  group: SncZIndexGroup
  value: number
}

let nextEntryId = 1
const stack: ZIndexEntry[] = []

/** Возвращает максимальный z-index среди активных элементов стека. */
function getHighestZIndex(): number {
  let max = 0
  for (const item of stack) {
    if (item.value > max) {
      max = item.value
    }
  }
  return max
}

/** Императивный менеджер стека z-index (используется оверлеями и сервисами). */
export const zIndexManager = {
  allocate(group: SncZIndexGroup = 'overlay', baseValue?: number): { id: number; value: number } {
    const base = baseValue ?? DEFAULT_Z_INDEX[group]
    const highest = getHighestZIndex()
    const value = highest >= base ? highest + 1 : base
    const id = nextEntryId++
    stack.push({ id, group, value })
    return { id, value }
  },

  release(id: number): void {
    const index = stack.findIndex((item) => item.id === id)
    if (index !== -1) {
      stack.splice(index, 1)
    }
  },

  current(): number {
    return getHighestZIndex()
  },

  reset(): void {
    stack.length = 0
    nextEntryId = 1
  }
}

export interface UseZIndexReturn {
  zIndex: Readonly<Ref<number>>
  allocate: () => number
  release: () => void
}

/**
 * Управляемый стек z-index для оверлеев (Dialog, Drawer, Popover, Tooltip).
 * Гарантирует возрастающий z-index при каждом открытии и очистку при размонтировании.
 */
export function useZIndex(group: SncZIndexGroup = 'overlay'): UseZIndexReturn {
  const config = useSncUI()
  const zIndex = ref<number>(config.zIndex[group])
  let activeId: number | null = null

  function release(): void {
    if (activeId !== null) {
      zIndexManager.release(activeId)
      activeId = null
    }
  }

  function allocate(): number {
    release()
    if (typeof document === 'undefined') {
      zIndex.value = config.zIndex[group]
      return zIndex.value
    }
    const entry = zIndexManager.allocate(group, config.zIndex[group])
    activeId = entry.id
    zIndex.value = entry.value
    return entry.value
  }

  onScopeDispose(release)

  return {
    zIndex: readonly(zIndex),
    allocate,
    release
  }
}
