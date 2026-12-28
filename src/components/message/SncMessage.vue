<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconClose } from '../../icons'
import type { SncPassThroughObject } from '../../types'
import type { SncMessagePassThroughSections, SncMessageProps } from './types'

defineOptions({
  name: 'SncMessage',
  inheritAttrs: false
})

const props = withDefaults(defineProps<SncMessageProps>(), {
  severity: 'info',
  closable: false
})

const emit = defineEmits<{
  close: [event: Event]
  'life-end': []
}>()

const visible = ref(true)
const attrs = useAttrs()
const locale = useSncLocale()
let timer: ReturnType<typeof setTimeout> | null = null

const { pt } = usePassThrough<SncMessagePassThroughSections, SncMessageProps>('message', {
  props,
  pt: () => props.pt
})

const rootClasses = computed(() => [
  'snc-message',
  `snc-message-${props.severity}`,
  {
    'snc-message-outlined': props.variant === 'outlined',
    'snc-message-simple': props.variant === 'simple',
    'snc-message-sm': props.size === 'small',
    'snc-message-lg': props.size === 'large'
  }
])

function clearLifeTimer(): void {
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }
}

function close(event: Event): void {
  clearLifeTimer()
  visible.value = false
  emit('close', event)
}

onMounted(() => {
  if (props.life && props.life > 0) {
    timer = setTimeout(() => {
      visible.value = false
      emit('life-end')
    }, props.life)
  }
})

onBeforeUnmount(clearLifeTimer)
</script>

<template>
  <Transition name="snc-mask">
    <div
      v-if="visible"
      role="alert"
      aria-live="polite"
      aria-atomic="true"
      v-bind="
        pt('root', mergePassThroughAttrs({ class: rootClasses }, attrs as SncPassThroughObject))
      "
    >
      <div v-bind="pt('content', { class: 'snc-message-content' })">
        <span v-if="icon || $slots.icon" v-bind="pt('icon', { class: 'snc-message-icon' })">
          <slot name="icon">
            <SncIcon v-if="icon" :icon="icon" />
          </slot>
        </span>

        <span v-bind="pt('text', { class: 'snc-message-text' })">
          <slot />
        </span>

        <button
          v-if="closable"
          type="button"
          :aria-label="locale.aria.close"
          v-bind="pt('closeButton', { class: 'snc-message-close-button' })"
          @click="close"
        >
          <slot name="closeicon">
            <SncIconClose :size="16" v-bind="pt('closeIcon')" />
          </slot>
        </button>
      </div>
    </div>
  </Transition>
</template>
