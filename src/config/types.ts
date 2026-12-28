import type { SncLocale } from '../locale/types'
import type { DeepPartial, SncGlobalPassThrough } from '../types/common'

/** Базовые уровни z-index для разных групп оверлеев. */
export interface SncZIndexConfig {
  modal: number
  overlay: number
  menu: number
  tooltip: number
}

export type SncZIndexGroup = keyof SncZIndexConfig

/** Входные опции плагина SncUI при установке через app.use(SncUI, options). */
export interface SncUIOptions {
  ripple?: boolean
  locale?: DeepPartial<SncLocale>
  pt?: SncGlobalPassThrough
  zIndex?: Partial<SncZIndexConfig>
  unstyled?: boolean
}

/** Итоговая реактивная конфигурация ui-kit-sncard. */
export interface SncUIConfig {
  ripple: boolean
  locale: SncLocale
  pt: SncGlobalPassThrough
  zIndex: SncZIndexConfig
  unstyled: boolean
}
