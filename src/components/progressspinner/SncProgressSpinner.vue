<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncProgressSpinnerPassThroughSections, SncProgressSpinnerProps } from './types'

defineOptions({
  name: 'SncProgressSpinner'
})

const props = withDefaults(defineProps<SncProgressSpinnerProps>(), {
  strokeWidth: '2',
  fill: 'none',
  animationDuration: '2s'
})

const { pt } = usePassThrough<SncProgressSpinnerPassThroughSections, SncProgressSpinnerProps>(
  'progressspinner',
  {
    props,
    pt: () => props.pt
  }
)

const spinStyle = computed<CSSProperties>(() => ({
  animationDuration: props.animationDuration
}))
</script>

<template>
  <div role="progressbar" aria-busy="true" v-bind="pt('root', { class: 'snc-progressspinner' })">
    <svg
      viewBox="25 25 50 50"
      v-bind="pt('spin', { class: 'snc-progressspinner-spin', style: spinStyle })"
    >
      <circle
        cx="50"
        cy="50"
        r="20"
        :fill="fill"
        :stroke-width="strokeWidth"
        stroke-miterlimit="10"
        v-bind="pt('circle', { class: 'snc-progressspinner-circle' })"
      />
    </svg>
  </div>
</template>
