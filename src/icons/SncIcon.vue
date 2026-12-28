<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import type { SncIconProps } from './types'

defineOptions({
  name: 'SncIcon'
})

const props = withDefaults(defineProps<SncIconProps>(), {
  size: '1em',
  strokeWidth: 2,
  spin: false
})

const normalizedSize = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size
)

const wrapperStyle = computed<CSSProperties>(() => ({
  '--snc-icon-current-size': normalizedSize.value
}))
</script>

<template>
  <span
    class="snc-icon"
    :class="{ 'snc-icon-spin': spin }"
    :style="wrapperStyle"
    aria-hidden="true"
  >
    <component
      :is="icon"
      v-if="icon"
      :size="normalizedSize"
      :stroke-width="strokeWidth"
      :spin="false"
    />
    <slot v-else />
  </span>
</template>
