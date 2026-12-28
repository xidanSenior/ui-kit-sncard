<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: 'SncIconTags'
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
      d="M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z"
    />
    <path d="M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193" />
    <circle cx="10.5" cy="6.5" r=".5" fill="currentColor" />
  </svg>
</template>
