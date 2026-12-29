<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncStepListPassThroughSections, SncStepListProps } from '../stepper/types'

defineOptions({
  name: 'SncStepList'
})

const props = defineProps<SncStepListProps>()

const { pt } = usePassThrough<SncStepListPassThroughSections, SncStepListProps>('steplist', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div role="tablist" v-bind="pt('root', { class: 'snc-steplist' })">
    <slot />
  </div>
</template>
