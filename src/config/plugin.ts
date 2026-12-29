import {
  computed,
  getCurrentInstance,
  inject,
  reactive,
  readonly,
  type ComputedRef,
  type Plugin
} from 'vue'
import { ruLocale } from '../locale/ru'
import type { SncLocale } from '../locale/types'
import type { DeepPartial } from '../types/common'
import { SNC_UI_CONFIG_KEY } from './symbols'
import type { SncUIConfig, SncUIOptions, SncZIndexConfig } from './types'

/** Значения базовых порогов z-index по умолчанию. */
export const DEFAULT_Z_INDEX: SncZIndexConfig = {
  modal: 1100,
  overlay: 1000,
  menu: 1000,
  tooltip: 1200
}

/** Объединяет пользовательскую частичную локаль поверх базовой локали. */
export function mergeLocale(base: SncLocale, override?: DeepPartial<SncLocale>): SncLocale {
  if (!override) {
    return {
      ...base,
      fileSizeTypes: [...base.fileSizeTypes],
      dayNames: [...base.dayNames],
      dayNamesShort: [...base.dayNamesShort],
      dayNamesMin: [...base.dayNamesMin],
      monthNames: [...base.monthNames],
      monthNamesShort: [...base.monthNamesShort],
      aria: { ...base.aria }
    }
  }

  return {
    ...base,
    ...override,
    fileSizeTypes: override.fileSizeTypes ? [...override.fileSizeTypes] : [...base.fileSizeTypes],
    dayNames: override.dayNames ? [...override.dayNames] : [...base.dayNames],
    dayNamesShort: override.dayNamesShort ? [...override.dayNamesShort] : [...base.dayNamesShort],
    dayNamesMin: override.dayNamesMin ? [...override.dayNamesMin] : [...base.dayNamesMin],
    monthNames: override.monthNames ? [...override.monthNames] : [...base.monthNames],
    monthNamesShort: override.monthNamesShort
      ? [...override.monthNamesShort]
      : [...base.monthNamesShort],
    aria: {
      ...base.aria,
      ...override.aria
    }
  }
}

/** Создаёт нормализованную конфигурацию SncUI с RU-локалью по умолчанию. */
export function createSncUIConfig(options: SncUIOptions = {}): SncUIConfig {
  return {
    ripple: options.ripple ?? false,
    locale: mergeLocale(ruLocale, options.locale),
    pt: options.pt ? { ...options.pt } : {},
    zIndex: {
      ...DEFAULT_Z_INDEX,
      ...options.zIndex
    },
    unstyled: options.unstyled ?? false
  }
}

const fallbackConfig = readonly(reactive(createSncUIConfig())) as SncUIConfig

/**
 * Возвращает текущую конфигурацию SncUI из контекста Vue-приложения.
 * Вне приложения (или если плагин не подключён) безопасно возвращает дефолтную конфигурацию.
 */
export function useSncUI(): SncUIConfig {
  if (getCurrentInstance()) {
    return inject(SNC_UI_CONFIG_KEY, fallbackConfig)
  }
  return fallbackConfig
}

/** Возвращает реактивную текущую локаль ui-kit-sncard. */
export function useSncLocale(): ComputedRef<SncLocale> {
  const config = useSncUI()
  return computed(() => config.locale)
}

/**
 * Vue-плагин конфигурации ui-kit-sncard.
 * Намеренно не регистрирует компоненты глобально ради сохранения малого eager-чанка.
 */
export const SncUI: Plugin<[SncUIOptions?]> = {
  install(app, options) {
    const config = reactive(createSncUIConfig(options))
    app.provide(SNC_UI_CONFIG_KEY, config)
    app.config.globalProperties.$sncui = config
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $sncui: SncUIConfig
  }
}
