<script setup lang="ts">
import { usePassThrough } from '../../composables/usePassThrough'
import type { SncCardPassThroughSections, SncCardProps } from './types'

defineOptions({
  name: 'SncCard'
})

const props = defineProps<SncCardProps>()

const { pt } = usePassThrough<SncCardPassThroughSections, SncCardProps>('card', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-card' })">
    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-card-header' })">
      <slot name="header" />
    </div>
    <div v-bind="pt('body', { class: 'snc-card-body' })">
      <div
        v-if="$slots.title || $slots.subtitle"
        v-bind="pt('caption', { class: 'snc-card-caption' })"
      >
        <div v-if="$slots.title" v-bind="pt('title', { class: 'snc-card-title' })">
          <slot name="title" />
        </div>
        <div v-if="$slots.subtitle" v-bind="pt('subtitle', { class: 'snc-card-subtitle' })">
          <slot name="subtitle" />
        </div>
      </div>
      <div
        v-if="$slots.content || $slots.default"
        v-bind="pt('content', { class: 'snc-card-content' })"
      >
        <slot name="content">
          <slot />
        </slot>
      </div>
      <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-card-footer' })">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
