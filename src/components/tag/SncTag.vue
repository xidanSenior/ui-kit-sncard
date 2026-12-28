<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon } from '../../icons'
import type { SncTagPassThroughSections, SncTagProps } from './types'

defineOptions({
  name: 'SncTag'
})

const props = withDefaults(defineProps<SncTagProps>(), {
  rounded: false
})

const { pt } = usePassThrough<SncTagPassThroughSections, SncTagProps>('tag', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-tag',
  props.severity ? `snc-tag-${props.severity}` : undefined,
  {
    'snc-tag-rounded': props.rounded
  }
])
</script>

<template>
  <span v-bind="pt('root', { class: rootClasses })">
    <span v-if="icon || $slots.icon" v-bind="pt('icon', { class: 'snc-tag-icon' })">
      <slot name="icon">
        <SncIcon v-if="icon" :icon="icon" />
      </slot>
    </span>
    <span v-bind="pt('label', { class: 'snc-tag-label' })">
      <slot>{{ value }}</slot>
    </span>
  </span>
</template>
