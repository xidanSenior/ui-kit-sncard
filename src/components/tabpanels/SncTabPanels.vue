<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncTabPanelsPassThroughSections, SncTabPanelsProps } from '../tabs/types'

defineOptions({
  name: 'SncTabPanels'
})

const props = defineProps<SncTabPanelsProps>()

const { pt } = usePassThrough<SncTabPanelsPassThroughSections, SncTabPanelsProps>('tabpanels', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-tabpanels' })">
    <slot />
  </div>
</template>
