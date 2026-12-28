import type { InjectionKey, Ref } from 'vue'
import type { SncStepperValue } from './types'

export interface SncStepperContext {
  activeValue: Ref<SncStepperValue | undefined>
  linear: Ref<boolean>
  baseId: string
  steps: Ref<SncStepperValue[]>
  registerStep: (value: SncStepperValue) => void
  unregisterStep: (value: SncStepperValue) => void
  getStepIndex: (value: SncStepperValue) => number
  isStepActive: (value: SncStepperValue) => boolean
  isStepCompleted: (value: SncStepperValue) => boolean
  updateValue: (value: SncStepperValue) => void
  getStepId: (value: SncStepperValue) => string
  getPanelId: (value: SncStepperValue) => string
}

export const SNC_STEPPER_KEY: InjectionKey<SncStepperContext> = Symbol('snc-stepper')
