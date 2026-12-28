<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon } from '../../icons'
import type { SncInputIconPassThroughSections, SncInputIconProps } from './types'

defineOptions({
  name: 'SncInputIcon'
})

const props = withDefaults(defineProps<SncInputIconProps>(), {
  spin: false
})

const { pt } = usePassThrough<SncInputIconPassThroughSections, SncInputIconProps>('inputicon', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <span v-bind="pt('root', { class: 'snc-inputicon' })">
    <slot>
      <SncIcon v-if="icon" :icon="icon" :spin="spin" />
    </slot>
  </span>
</template>
