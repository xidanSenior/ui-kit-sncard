<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: 'SncIconHash'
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
    <line x1="4" x2="20" y1="9" y2="9" />
    <line x1="4" x2="20" y1="15" y2="15" />
    <line x1="10" x2="8" y1="3" y2="21" />
    <line x1="16" x2="14" y1="3" y2="21" />
  </svg>
</template>
