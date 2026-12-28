<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncInputGroupAddonPassThroughSections, SncInputGroupAddonProps } from './types'

defineOptions({
  name: 'SncInputGroupAddon'
})

const props = defineProps<SncInputGroupAddonProps>()

const { pt } = usePassThrough<SncInputGroupAddonPassThroughSections, SncInputGroupAddonProps>(
  'inputgroupaddon',
  {
    props,
    pt: () => props.pt
  }
)
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-inputgroupaddon' })">
    <slot />
  </div>
</template>
