import type { Component, InjectionKey, Plugin } from 'vue'
import { getCurrentInstance, inject } from 'vue'
import type { SncButtonProps } from '../../components/button/types'

export interface SncConfirmOptions {
  /** Элемент-триггер (используется SncConfirmPopup для позиционирования). */
  target?: HTMLElement | EventTarget | null
  /** Имя группы ConfirmDialog / ConfirmPopup. */
  group?: string
  /** Заголовок диалога подтверждения. */
  header?: string
  /** Основной текст сообщения. */
  message?: string
  /** Компонент иконки из ui-kit-sncard/icons. */
  icon?: Component
  /** Текст кнопки подтверждения (перекрывает acceptProps.label). */
  acceptLabel?: string
  /** Текст кнопки отмены (перекрывает rejectProps.label). */
  rejectLabel?: string
  /** Пропсы кнопки подтверждения SncButton. */
  acceptProps?: Partial<SncButtonProps>
  /** Пропсы кнопки отмены SncButton. */
  rejectProps?: Partial<SncButtonProps>
  /** Разрешить закрытие по клавише Escape (по умолчанию true). */
  closeOnEscape?: boolean
  /** Блокировать прокрутку страницы для SncConfirmDialog. */
  blockScroll?: boolean
  /** Колбэк при подтверждении. */
  accept?: () => void
  /** Колбэк при отклонении. */
  reject?: () => void
  /** Колбэк при любом скрытии диалога. */
  onHide?: () => void
}

export interface SncConfirmServiceMethods {
  require: (options: SncConfirmOptions) => void
  close: () => void
}

type ConfirmEventType = 'confirm' | 'close'
type ConfirmListener = (payload?: SncConfirmOptions) => void

export interface SncConfirmEventBus {
  on: (type: ConfirmEventType, listener: ConfirmListener) => void
  off: (type: ConfirmEventType, listener: ConfirmListener) => void
  emit: (type: ConfirmEventType, payload?: SncConfirmOptions) => void
}

function createConfirmEventBus(): SncConfirmEventBus {
  const listeners = new Map<ConfirmEventType, Set<ConfirmListener>>()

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

export const sncConfirmEventBus = createConfirmEventBus()

export const SNC_CONFIRM_SYMBOL: InjectionKey<SncConfirmServiceMethods> =
  Symbol('SncConfirmService')

/** Внутренний ключ изолированной шины подтверждений для экземпляра Vue-приложения. */
export const SNC_CONFIRM_BUS_SYMBOL: InjectionKey<SncConfirmEventBus> =
  Symbol('SncConfirmEventBus')

function createConfirmService(bus: SncConfirmEventBus): SncConfirmServiceMethods {
  return {
    require(options) {
      bus.emit('confirm', options)
    },
    close() {
      bus.emit('close')
    }
  }
}

const defaultConfirmService = createConfirmService(sncConfirmEventBus)

/** Плагин сервиса подтверждений SncConfirmService (app.use(SncConfirmService)). */
export const SncConfirmService: Plugin = {
  install(app) {
    const bus = createConfirmEventBus()
    const service = createConfirmService(bus)
    app.provide(SNC_CONFIRM_BUS_SYMBOL, bus)
    app.provide(SNC_CONFIRM_SYMBOL, service)
    app.config.globalProperties.$sncconfirm = service
  }
}

/** Composable доступа к сервису подтверждений SncConfirmDialog / SncConfirmPopup. */
export function useSncConfirm(): SncConfirmServiceMethods {
  if (getCurrentInstance()) {
    return inject(SNC_CONFIRM_SYMBOL, defaultConfirmService)
  }
  return defaultConfirmService
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $sncconfirm: SncConfirmServiceMethods
  }
}
