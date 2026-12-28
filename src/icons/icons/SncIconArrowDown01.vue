<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: 'SncIconArrowDown01'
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
    <path d="m3 16 4 4 4-4" />
    <path d="M7 20V4" />
    <rect x="15" y="4" width="4" height="6" ry="2" />
    <path d="M17 20v-6h-2" />
    <path d="M15 20h4" />
  </svg>
</template>
