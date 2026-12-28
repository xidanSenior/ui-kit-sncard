<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncProgressBarPassThroughSections, SncProgressBarProps } from './types'

defineOptions({
  name: 'SncProgressBar'
})

const props = withDefaults(defineProps<SncProgressBarProps>(), {
  value: 0,
  mode: 'determinate',
  showValue: true
})

const { pt } = usePassThrough<SncProgressBarPassThroughSections, SncProgressBarProps>(
  'progressbar',
  {
    props,
    pt: () => props.pt
  }
)

const isDeterminate = computed(() => props.mode === 'determinate')
const clampedValue = computed(() => Math.min(100, Math.max(0, props.value ?? 0)))

const rootClasses = computed(() => [
  'snc-progressbar',
  isDeterminate.value ? 'snc-progressbar-determinate' : 'snc-progressbar-indeterminate'
])

const valueStyle = computed<CSSProperties>(() =>
  isDeterminate.value ? { width: `${clampedValue.value}%` } : {}
)
</script>

<template>
  <div
    role="progressbar"
    :aria-valuemin="isDeterminate ? 0 : undefined"
    :aria-valuemax="isDeterminate ? 100 : undefined"
    :aria-valuenow="isDeterminate ? clampedValue : undefined"
    v-bind="pt('root', { class: rootClasses })"
  >
    <div v-bind="pt('value', { class: 'snc-progressbar-value', style: valueStyle })">
      <div
        v-if="isDeterminate && showValue"
        v-bind="pt('label', { class: 'snc-progressbar-label' })"
      >
        <slot>{{ clampedValue }}%</slot>
      </div>
    </div>
  </div>
</template>
