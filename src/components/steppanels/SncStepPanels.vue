<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncStepPanelsPassThroughSections, SncStepPanelsProps } from '../stepper/types'

defineOptions({
  name: 'SncStepPanels'
})

const props = defineProps<SncStepPanelsProps>()

const { pt } = usePassThrough<SncStepPanelsPassThroughSections, SncStepPanelsProps>('steppanels', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-steppanels' })">
    <slot />
  </div>
</template>
