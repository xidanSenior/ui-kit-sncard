<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIconMinus, SncIconPlus } from '../../icons'
import type { SncPanelPassThroughSections, SncPanelProps, SncPanelToggleEvent } from './types'

defineOptions({
  name: 'SncPanel'
})

const props = withDefaults(defineProps<SncPanelProps>(), {
  toggleable: false,
  collapsed: false
})

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
  toggle: [event: SncPanelToggleEvent]
}>()

const isCollapsed = ref(props.collapsed)

watch(
  () => props.collapsed,
  (val) => {
    isCollapsed.value = val
  }
)

const locale = useSncLocale()
const panelId = useId(undefined, 'snc-panel')
const headerId = `${panelId}-header`
const contentId = `${panelId}-content`

const { pt } = usePassThrough<SncPanelPassThroughSections, SncPanelProps, { collapsed: boolean }>(
  'panel',
  {
    props,
    pt: () => props.pt,
    state: () => ({ collapsed: isCollapsed.value })
  }
)

const rootClasses = computed(() => [
  'snc-panel',
  {
    'snc-panel-toggleable': props.toggleable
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
  <div v-bind="pt('root', { class: rootClasses })">
    <div
      v-if="header || $slots.header || $slots.icons || toggleable"
      v-bind="pt('header', { class: 'snc-panel-header' })"
    >
      <slot name="header">
        <span v-if="header" :id="headerId" v-bind="pt('title', { class: 'snc-panel-title' })">
          {{ header }}
        </span>
      </slot>

      <div
        v-if="$slots.icons || toggleable"
        v-bind="pt('headerActions', { class: 'snc-panel-header-actions' })"
      >
        <slot name="icons" />
        <button
          v-if="toggleable"
          type="button"
          :aria-expanded="!isCollapsed"
          :aria-controls="contentId"
          :aria-label="header || (isCollapsed ? locale.aria.expandRow : locale.aria.collapseRow)"
          v-bind="pt('toggleButton', { class: 'snc-panel-toggle-button', ...toggleButtonProps })"
          @click="toggle"
        >
          <slot name="togglericon" :collapsed="isCollapsed">
            <SncIconPlus v-if="isCollapsed" :size="16" />
            <SncIconMinus v-else :size="16" />
          </slot>
        </button>
      </div>
    </div>

    <Transition name="snc-collapse">
      <div
        v-show="!isCollapsed"
        :id="contentId"
        role="region"
        :aria-labelledby="header && !$slots.header ? headerId : undefined"
        v-bind="pt('contentContainer', { class: 'snc-panel-content-container' })"
      >
        <div v-bind="pt('content', { class: 'snc-panel-content' })">
          <slot />
        </div>
        <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-panel-footer' })">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </div>
</template>
