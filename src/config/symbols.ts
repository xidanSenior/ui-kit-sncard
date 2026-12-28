import type { InjectionKey } from 'vue'
import type { SncUIConfig } from './types'

/** Ключ инъекции конфигурации SncUI через provide/inject. */
export const SNC_UI_CONFIG_KEY: InjectionKey<SncUIConfig> = Symbol('SncUIConfig')
