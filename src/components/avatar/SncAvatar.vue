<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon } from '../../icons'
import { sanitizeImageUrl } from '../../utils/security'
import type { SncAvatarPassThroughSections, SncAvatarProps } from './types'

defineOptions({
  name: 'SncAvatar'
})

const props = withDefaults(defineProps<SncAvatarProps>(), {
  size: 'normal',
  shape: 'square'
})

const emit = defineEmits<{
  error: [event: Event]
}>()

const { pt } = usePassThrough<SncAvatarPassThroughSections, SncAvatarProps>('avatar', {
  props,
  pt: () => props.pt
})

const safeImageSrc = computed(() => sanitizeImageUrl(props.image))

const rootClasses = computed(() => [
  'snc-avatar',
  {
    'snc-avatar-circle': props.shape === 'circle',
    'snc-avatar-lg': props.size === 'large',
    'snc-avatar-xl': props.size === 'xlarge',
    'snc-avatar-image': Boolean(safeImageSrc.value)
  }
])
</script>

<template>
  <div
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="pt('root', { class: rootClasses })"
  >
    <slot>
      <img
        v-if="safeImageSrc"
        :src="safeImageSrc"
        :alt="ariaLabel ?? label ?? ''"
        v-bind="pt('image', { class: 'snc-avatar-img' })"
        @error="emit('error', $event)"
      />
      <span v-else-if="icon || $slots.icon" v-bind="pt('icon', { class: 'snc-avatar-icon' })">
        <slot name="icon">
          <SncIcon v-if="icon" :icon="icon" />
        </slot>
      </span>
      <span v-else-if="label" v-bind="pt('label', { class: 'snc-avatar-label' })">
        {{ label }}
      </span>
    </slot>
  </div>
</template>
