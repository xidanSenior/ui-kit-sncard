<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncButtonGroupPassThroughSections, SncButtonGroupProps } from './types'

defineOptions({
  name: 'SncButtonGroup'
})

const props = defineProps<SncButtonGroupProps>()

const { pt } = usePassThrough<SncButtonGroupPassThroughSections, SncButtonGroupProps>(
  'buttongroup',
  {
    props,
    pt: () => props.pt
  }
)
</script>

<template>
  <span role="group" v-bind="pt('root', { class: 'snc-buttongroup' })">
    <slot />
  </span>
</template>
