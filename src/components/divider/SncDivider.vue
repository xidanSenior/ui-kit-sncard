<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncDividerPassThroughSections, SncDividerProps } from './types'

defineOptions({
  name: 'SncDivider'
})

const props = withDefaults(defineProps<SncDividerProps>(), {
  layout: 'horizontal',
  type: 'solid'
})

const { pt } = usePassThrough<SncDividerPassThroughSections, SncDividerProps>('divider', {
  props,
  pt: () => props.pt
})

const resolvedAlign = computed(() => {
  if (props.align) return props.align
  return props.layout === 'horizontal' ? 'left' : 'center'
})

const rootClasses = computed(() => [
  'snc-divider',
  `snc-divider-${props.layout}`,
  `snc-divider-${props.type}`,
  `snc-divider-${resolvedAlign.value}`
])
</script>

<template>
  <div role="separator" :aria-orientation="layout" v-bind="pt('root', { class: rootClasses })">
    <div v-if="$slots.default" v-bind="pt('content', { class: 'snc-divider-content' })">
      <slot />
    </div>
  </div>
</template>
