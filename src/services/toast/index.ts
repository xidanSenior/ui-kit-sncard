import type { InjectionKey, Plugin } from 'vue'
import { getCurrentInstance, inject } from 'vue'
import type { SncSeverity } from '../../types'

export interface SncToastMessageOptions {
  /** Уровень важности уведомления. */
  severity?: SncSeverity
  /** Заголовок уведомления. */
  summary?: string
  /** Подробный текст уведомления. */
  detail?: unknown
  /** Показывать кнопку закрытия (по умолчанию true). */
  closable?: boolean
  /** Время жизни в мс (если не задано — не закрывается автоматически). */
  life?: number
  /** Имя группы SncToast. */
  group?: string
  /** Дополнительные CSS-классы для элемента уведомления. */
  styleClass?: string
  /** Дополнительные CSS-классы для контента. */
  contentStyleClass?: string
  /** Внутренний идентификатор экземпляра уведомления. */
  id?: number
}

export interface SncToastServiceMethods {
  add: (message: SncToastMessageOptions) => void
  remove: (message: SncToastMessageOptions) => void
  removeGroup: (group: string) => void
  removeAllGroups: () => void
}

type ToastEventType = 'add' | 'remove' | 'remove-group' | 'remove-all-groups'
type ToastListener = (payload?: unknown) => void

/** Простая типизированная шина событий для связи useSncToast() и <SncToast>. */
export interface SncToastEventBus {
  on: (type: ToastEventType, listener: ToastListener) => void
  off: (type: ToastEventType, listener: ToastListener) => void
  emit: (type: ToastEventType, payload?: unknown) => void
}

function createToastEventBus(): SncToastEventBus {
  const listeners = new Map<ToastEventType, Set<ToastListener>>()

  return {
    on(type, listener) {
      let set = listeners.get(type)
      if (!set) {
        set = new Set()
        listeners.set(type, set)
      }
      set.add(listener)
    },
    off(type, listener) {
      listeners.get(type)?.delete(listener)
    },
    emit(type, payload) {
      listeners.get(type)?.forEach((listener) => listener(payload))
    }
  }
}

export const sncToastEventBus = createToastEventBus()

export const SNC_TOAST_SYMBOL: InjectionKey<SncToastServiceMethods> = Symbol('SncToastService')

/** Внутренний ключ изолированной шины уведомлений для экземпляра Vue-приложения. */
export const SNC_TOAST_BUS_SYMBOL: InjectionKey<SncToastEventBus> = Symbol('SncToastEventBus')

function createToastService(bus: SncToastEventBus): SncToastServiceMethods {
  return {
    add(message) {
      bus.emit('add', message)
    },
    remove(message) {
      bus.emit('remove', message)
    },
    removeGroup(group) {
      bus.emit('remove-group', group)
    },
    removeAllGroups() {
      bus.emit('remove-all-groups')
    }
  }
}

const defaultToastService = createToastService(sncToastEventBus)

/** Плагин сервиса уведомлений SncToastService (app.use(SncToastService)). */
export const SncToastService: Plugin = {
  install(app) {
    const bus = createToastEventBus()
    const service = createToastService(bus)
    app.provide(SNC_TOAST_BUS_SYMBOL, bus)
    app.provide(SNC_TOAST_SYMBOL, service)
    app.config.globalProperties.$snctoast = service
  }
}

/** Composable доступа к сервису уведомлений SncToast. */
export function useSncToast(): SncToastServiceMethods {
  if (getCurrentInstance()) {
    return inject(SNC_TOAST_SYMBOL, defaultToastService)
  }
  return defaultToastService
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $snctoast: SncToastServiceMethods
  }
}
