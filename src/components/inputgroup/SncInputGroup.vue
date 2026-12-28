<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncInputGroupPassThroughSections, SncInputGroupProps } from './types'

defineOptions({
  name: 'SncInputGroup'
})

const props = withDefaults(defineProps<SncInputGroupProps>(), {
  fluid: false
})

const { pt } = usePassThrough<SncInputGroupPassThroughSections, SncInputGroupProps>('inputgroup', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-inputgroup',
  {
    'snc-inputgroup-fluid': props.fluid,
    'snc-fluid': props.fluid
  }
])
</script>

<template>
  <div v-bind="pt('root', { class: rootClasses })">
    <slot />
  </div>
</template>
