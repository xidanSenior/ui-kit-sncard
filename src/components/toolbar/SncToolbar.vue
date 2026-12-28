<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncToolbarPassThroughSections, SncToolbarProps } from './types'

defineOptions({
  name: 'SncToolbar'
})

const props = defineProps<SncToolbarProps>()

const { pt } = usePassThrough<SncToolbarPassThroughSections, SncToolbarProps>('toolbar', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div
    role="toolbar"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="pt('root', { class: 'snc-toolbar' })"
  >
    <div v-bind="pt('start', { class: 'snc-toolbar-start' })">
      <slot name="start" />
    </div>
    <div v-bind="pt('center', { class: 'snc-toolbar-center' })">
      <slot name="center" />
    </div>
    <div v-bind="pt('end', { class: 'snc-toolbar-end' })">
      <slot name="end" />
    </div>
  </div>
</template>
