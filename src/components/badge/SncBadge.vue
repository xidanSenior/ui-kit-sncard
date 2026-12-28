<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncBadgePassThroughSections, SncBadgeProps } from './types'

defineOptions({
  name: 'SncBadge'
})

const props = defineProps<SncBadgeProps>()
const slots = useSlots()

const { pt } = usePassThrough<SncBadgePassThroughSections, SncBadgeProps>('badge', {
  props,
  pt: () => props.pt
})

const hasValue = computed(
  () =>
    (props.value !== undefined && props.value !== null && props.value !== '') ||
    Boolean(slots.default)
)

const isSingleChar = computed(
  () => props.value !== undefined && props.value !== null && String(props.value).length === 1
)

const rootClasses = computed(() => [
  'snc-badge',
  props.severity ? `snc-badge-${props.severity}` : undefined,
  {
    'snc-badge-dot': !hasValue.value,
    'snc-badge-circle': hasValue.value && isSingleChar.value,
    'snc-badge-sm': props.size === 'small',
    'snc-badge-lg': props.size === 'large',
    'snc-badge-xl': props.size === 'xlarge'
  }
])
</script>

<template>
  <span v-bind="pt('root', { class: rootClasses })">
    <slot>{{ value }}</slot>
  </span>
</template>
