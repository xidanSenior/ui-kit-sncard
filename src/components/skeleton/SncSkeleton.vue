<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncSkeletonPassThroughSections, SncSkeletonProps } from './types'

defineOptions({
  name: 'SncSkeleton'
})

const props = withDefaults(defineProps<SncSkeletonProps>(), {
  shape: 'rectangle',
  width: '100%',
  height: '1rem',
  animation: 'wave'
})

const { pt } = usePassThrough<SncSkeletonPassThroughSections, SncSkeletonProps>('skeleton', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-skeleton',
  {
    'snc-skeleton-circle': props.shape === 'circle',
    'snc-skeleton-none': props.animation === 'none'
  }
])

const rootStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = props.size
    ? { width: props.size, height: props.size }
    : { width: props.width, height: props.height }

  if (props.borderRadius) {
    style.borderRadius = props.borderRadius
  }

  return style
})
</script>

<template>
  <div aria-hidden="true" v-bind="pt('root', { class: rootClasses, style: rootStyle })" />
</template>
