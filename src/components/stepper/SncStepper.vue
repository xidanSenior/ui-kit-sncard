<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_STEPPER_KEY } from './context'
import type { SncStepperPassThroughSections, SncStepperProps, SncStepperValue } from './types'

defineOptions({
  name: 'SncStepper'
})

const props = withDefaults(defineProps<SncStepperProps>(), {
  linear: false
})

const emit = defineEmits<{
  'update:value': [value: SncStepperValue]
}>()

const baseId = useId('snc-stepper')
const internalValue = ref<SncStepperValue | undefined>(props.value)
const steps = ref<SncStepperValue[]>([])

watch(
  () => props.value,
  (next) => {
    internalValue.value = next
  }
)

const activeValue = computed(() => (props.value !== undefined ? props.value : internalValue.value))

function registerStep(val: SncStepperValue): void {
  if (!steps.value.includes(val)) {
    steps.value = [...steps.value, val]
  }
}

function unregisterStep(val: SncStepperValue): void {
  steps.value = steps.value.filter((item) => item !== val)
}

function getStepIndex(val: SncStepperValue): number {
  return steps.value.indexOf(val)
}

function isStepActive(val: SncStepperValue): boolean {
  return activeValue.value === val
}

function isStepCompleted(val: SncStepperValue): boolean {
  if (activeValue.value === undefined) return false
  const activeIdx = steps.value.indexOf(activeValue.value)
  const targetIdx = steps.value.indexOf(val)
  return activeIdx !== -1 && targetIdx !== -1 && targetIdx < activeIdx
}

function updateValue(val: SncStepperValue): void {
  if (activeValue.value === val) return
  internalValue.value = val
  emit('update:value', val)
}

function getStepId(val: SncStepperValue): string {
  return `${baseId}-step-${String(val)}`
}

function getPanelId(val: SncStepperValue): string {
  return `${baseId}-steppanel-${String(val)}`
}

provide(SNC_STEPPER_KEY, {
  activeValue,
  linear: computed(() => props.linear),
  baseId,
  steps,
  registerStep,
  unregisterStep,
  getStepIndex,
  isStepActive,
  isStepCompleted,
  updateValue,
  getStepId,
  getPanelId
})

const { pt } = usePassThrough<SncStepperPassThroughSections, SncStepperProps>('stepper', {
  props,
  pt: () => props.pt,
  state: () => ({ activeValue: activeValue.value })
})
</script>

<template>
  <div
    role="tablist"
    v-bind="
      pt('root', {
        class: ['snc-stepper', { 'snc-stepper-linear': linear }]
      })
    "
  >
    <slot />
  </div>
</template>
