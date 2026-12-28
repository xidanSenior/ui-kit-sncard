<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIconMinus, SncIconPlus } from '../../icons'
import type {
  SncFieldsetPassThroughSections,
  SncFieldsetProps,
  SncFieldsetToggleEvent
} from './types'

defineOptions({
  name: 'SncFieldset'
})

const props = withDefaults(defineProps<SncFieldsetProps>(), {
  toggleable: false,
  collapsed: false
})

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
  toggle: [event: SncFieldsetToggleEvent]
}>()

const isCollapsed = ref(props.collapsed)

watch(
  () => props.collapsed,
  (val) => {
    isCollapsed.value = val
  }
)

const fieldsetId = useId(undefined, 'snc-fieldset')
const legendId = `${fieldsetId}-legend`
const contentId = `${fieldsetId}-content`

const { pt } = usePassThrough<
  SncFieldsetPassThroughSections,
  SncFieldsetProps,
  { collapsed: boolean }
>('fieldset', {
  props,
  pt: () => props.pt,
  state: () => ({ collapsed: isCollapsed.value })
})

const rootClasses = computed(() => [
  'snc-fieldset',
  {
    'snc-fieldset-toggleable': props.toggleable
  }
])

function toggle(event: Event): void {
  if (!props.toggleable) return
  const next = !isCollapsed.value
  isCollapsed.value = next
  emit('update:collapsed', next)
  emit('toggle', { originalEvent: event, value: next })
}
</script>

<template>
  <fieldset v-bind="pt('root', { class: rootClasses })">
    <legend v-if="legend || $slots.legend" v-bind="pt('legend', { class: 'snc-fieldset-legend' })">
      <button
        v-if="toggleable"
        :id="legendId"
        type="button"
        :aria-expanded="!isCollapsed"
        :aria-controls="contentId"
        v-bind="pt('toggleButton', { class: 'snc-fieldset-toggle-button', ...toggleButtonProps })"
        @click="toggle"
      >
        <span v-bind="pt('toggleIcon', { class: 'snc-fieldset-toggle-icon' })">
          <slot name="togglericon" :collapsed="isCollapsed">
            <SncIconPlus v-if="isCollapsed" :size="16" />
            <SncIconMinus v-else :size="16" />
          </slot>
        </span>
        <span v-bind="pt('legendLabel', { class: 'snc-fieldset-legend-label' })">
          <slot name="legend">{{ legend }}</slot>
        </span>
      </button>

      <span
        v-else
        :id="legendId"
        v-bind="pt('legendLabel', { class: 'snc-fieldset-legend-label' })"
      >
        <slot name="legend">{{ legend }}</slot>
      </span>
    </legend>

    <Transition name="snc-collapse">
      <div
        v-show="!isCollapsed"
        :id="contentId"
        role="region"
        :aria-labelledby="legend || $slots.legend ? legendId : undefined"
        v-bind="pt('contentContainer', { class: 'snc-fieldset-content-container' })"
      >
        <div v-bind="pt('content', { class: 'snc-fieldset-content' })">
          <slot />
        </div>
      </div>
    </Transition>
  </fieldset>
</template>
