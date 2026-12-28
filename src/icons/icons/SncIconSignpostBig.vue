<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: 'SncIconSignpostBig'
})

const props = withDefaults(defineProps<SncSvgIconProps>(), {
  size: '1em',
  strokeWidth: 2,
  spin: false
})

const normalizedSize = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size
)
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="snc-icon-svg"
    :class="{ 'snc-icon-spin': spin }"
    :width="normalizedSize"
    :height="normalizedSize"
    :stroke-width="strokeWidth"
    aria-hidden="true"
  >
    <path d="M10 9H4L2 7l2-2h6" />
    <path d="M14 5h6l2 2-2 2h-6" />
    <path d="M10 22V4a2 2 0 1 1 4 0v18" />
    <path d="M8 22h8" />
  </svg>
</template>
