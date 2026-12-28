<script setup lang="ts">
import { computed } from 'vue'
import {
  SncIconAlertCircle,
  SncIconAlertTriangle,
  SncIconCheckCircle,
  SncIconInfo
} from '../../icons'
import SncMessage from '../message/SncMessage.vue'
import type { SncMessageProps } from '../message/types'

defineOptions({
  name: 'SncInlineMessage'
})

const props = withDefaults(defineProps<SncMessageProps>(), {
  severity: 'danger',
  size: 'small',
  closable: false
})

const emit = defineEmits<{
  close: [event: Event]
  'life-end': []
}>()

const defaultIcon = computed(() => {
  if (props.icon) return props.icon
  switch (props.severity) {
    case 'success':
      return SncIconCheckCircle
    case 'warn':
      return SncIconAlertTriangle
    case 'danger':
      return SncIconAlertCircle
    case 'info':
      return SncIconInfo
    default:
      return undefined
  }
})
</script>

<template>
  <SncMessage
    v-bind="props"
    :icon="defaultIcon"
    class="snc-inline-message"
    @close="emit('close', $event)"
    @life-end="emit('life-end')"
  >
    <template v-if="$slots.icon" #icon>
      <slot name="icon" />
    </template>
    <slot />
    <template v-if="$slots.closeicon" #closeicon>
      <slot name="closeicon" />
    </template>
  </SncMessage>
</template>
