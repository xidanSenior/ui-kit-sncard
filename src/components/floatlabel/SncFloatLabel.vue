<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncFloatLabelPassThroughSections, SncFloatLabelProps } from './types'

defineOptions({
  name: 'SncFloatLabel'
})

const props = withDefaults(defineProps<SncFloatLabelProps>(), {
  variant: 'over'
})

const focused = ref(false)

const { pt } = usePassThrough<SncFloatLabelPassThroughSections, SncFloatLabelProps>('floatlabel', {
  props,
  pt: () => props.pt,
  state: () => ({ focused: focused.value })
})

const rootClasses = computed(() => [
  'snc-floatlabel',
  {
    'snc-floatlabel-over': props.variant === 'over',
    'snc-floatlabel-in': props.variant === 'in',
    'snc-floatlabel-on': props.variant === 'on',
    'snc-floatlabel-focused': focused.value
  }
])

function onFocusIn(): void {
  focused.value = true
}

function onFocusOut(event: FocusEvent): void {
  const current = event.currentTarget as HTMLElement | null
  const next = event.relatedTarget as Node | null
  if (current && next && current.contains(next)) {
    return
  }
  focused.value = false
}
</script>

<template>
  <span v-bind="pt('root', { class: rootClasses })" @focusin="onFocusIn" @focusout="onFocusOut">
    <slot />
  </span>
</template>
