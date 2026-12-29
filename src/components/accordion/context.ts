import type { Component, ComputedRef, InjectionKey, Ref } from 'vue'
import type { SncAccordionValue } from './types'

export interface SncAccordionContext {
  multiple: Ref<boolean>
  lazy: Ref<boolean>
  keepAlive: Ref<boolean>
  expandIcon: Ref<Component | undefined>
  collapseIcon: Ref<Component | undefined>
  baseId: string
  isPanelActive: (value: SncAccordionValue) => boolean
  togglePanel: (event: Event, value: SncAccordionValue) => void
  nextAutoValue: () => number
}

export interface SncAccordionPanelContext {
  value: ComputedRef<SncAccordionValue>
  disabled: ComputedRef<boolean>
  active: ComputedRef<boolean>
  headerId: ComputedRef<string>
  contentId: ComputedRef<string>
  toggle: (event: Event) => void
}

export const SNC_ACCORDION_KEY: InjectionKey<SncAccordionContext> = Symbol('snc-accordion')
export const SNC_ACCORDION_PANEL_KEY: InjectionKey<SncAccordionPanelContext> =
  Symbol('snc-accordion-panel')
