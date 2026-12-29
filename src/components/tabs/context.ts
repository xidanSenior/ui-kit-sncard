import type { InjectionKey, Ref } from 'vue'
import type { SncTabsValue } from './types'

export interface SncTabsContext {
  activeValue: Ref<SncTabsValue | undefined>
  scrollable: Ref<boolean>
  lazy: Ref<boolean>
  keepAlive: Ref<boolean>
  showNavigators: Ref<boolean>
  selectOnFocus: Ref<boolean>
  baseId: string
  updateValue: (value: SncTabsValue) => void
  isTabActive: (value: SncTabsValue) => boolean
  getTabId: (value: SncTabsValue) => string
  getPanelId: (value: SncTabsValue) => string
}

export const SNC_TABS_KEY: InjectionKey<SncTabsContext> = Symbol('snc-tabs')
