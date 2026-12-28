<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: 'SncIconHeadphones'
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
    <path
      d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
    />
  </svg>
</template>
