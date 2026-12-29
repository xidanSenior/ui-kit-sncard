<script setup lang="ts">
import { computed, inject, onScopeDispose, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_STEPPER_KEY } from '../stepper/context'
import type { SncStepPassThroughSections, SncStepProps } from '../stepper/types'

defineOptions({
  name: 'SncStep'
})

const props = withDefaults(defineProps<SncStepProps>(), {
  disabled: false,
  as: 'div'
})

const stepper = inject(SNC_STEPPER_KEY, null)

stepper?.registerStep(props.value)

watch(
  () => props.value,
  (next, prev) => {
    if (prev !== undefined && prev !== next) {
      stepper?.unregisterStep(prev)
    }
    stepper?.registerStep(next)
  }
)

onScopeDispose(() => {
  stepper?.unregisterStep(props.value)
})

const active = computed(() => stepper?.isStepActive(props.value) ?? false)
const completed = computed(() => stepper?.isStepCompleted(props.value) ?? false)
const isLinearBlocked = computed(() => Boolean(stepper?.linear.value) && !active.value)
const headerDisabled = computed(() => props.disabled || isLinearBlocked.value)

const displayNumber = computed(() => {
  const idx = stepper?.getStepIndex(props.value) ?? -1
  return idx >= 0 ? idx + 1 : props.value
})

function activateCallback(): void {
  if (props.disabled) return
  stepper?.updateValue(props.value)
}

function onHeaderClick(): void {
  if (headerDisabled.value) return
  stepper?.updateValue(props.value)
}

const a11yAttrs = computed(() => ({
  id: stepper?.getStepId(props.value),
  role: 'tab',
  'aria-controls': stepper?.getPanelId(props.value),
  'aria-current': active.value ? 'step' : undefined,
  'aria-disabled': headerDisabled.value ? 'true' : undefined
}))

const { pt } = usePassThrough<SncStepPassThroughSections, SncStepProps>('step', {
  props,
  pt: () => props.pt,
  state: () => ({ active: active.value, completed: completed.value })
})
</script>

<template>
  <component
    :is="as"
    v-bind="
      pt('root', {
        class: [
          'snc-step',
          {
            'snc-step-active': active,
            'snc-step-completed': completed,
            'snc-disabled': disabled
          }
        ]
      })
    "
  >
    <button
      type="button"
      :disabled="headerDisabled"
      v-bind="pt('header', { class: 'snc-step-header', ...a11yAttrs })"
      @click="onHeaderClick"
    >
      <span v-bind="pt('number', { class: 'snc-step-number' })">{{ displayNumber }}</span>
      <span v-bind="pt('title', { class: 'snc-step-title' })">
        <slot
          :active="active"
          :value="value"
          :a11y-attrs="a11yAttrs"
          :activate-callback="activateCallback"
        />
      </span>
    </button>
    <span
      role="presentation"
      aria-hidden="true"
      v-bind="pt('separator', { class: 'snc-stepper-separator' })"
    />
  </component>
</template>
