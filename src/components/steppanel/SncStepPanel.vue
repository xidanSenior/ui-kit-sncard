<script setup lang="ts">
import { computed, inject } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_STEPPER_KEY } from '../stepper/context'
import type {
  SncStepPanelPassThroughSections,
  SncStepPanelProps,
  SncStepperValue
} from '../stepper/types'

defineOptions({
  name: 'SncStepPanel'
})

const props = withDefaults(defineProps<SncStepPanelProps>(), {
  as: 'div'
})

const stepper = inject(SNC_STEPPER_KEY, null)

const active = computed(() => stepper?.isStepActive(props.value) ?? false)

function activateCallback(target: SncStepperValue): void {
  stepper?.updateValue(target)
}

const { pt } = usePassThrough<SncStepPanelPassThroughSections, SncStepPanelProps>('steppanel', {
  props,
  pt: () => props.pt,
  state: () => ({ active: active.value })
})
</script>

<template>
  <component
    :is="as"
    v-show="active"
    :id="stepper?.getPanelId(value)"
    role="tabpanel"
    :aria-labelledby="stepper?.getStepId(value)"
    v-bind="pt('root', { class: ['snc-steppanel', { 'snc-steppanel-active': active }] })"
  >
    <slot :active="active" :value="value" :activate-callback="activateCallback" />
  </component>
</template>
