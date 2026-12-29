<script setup lang="ts">
import { computed, inject } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_TABS_KEY } from '../tabs/context'
import type { SncTabPassThroughSections, SncTabProps } from '../tabs/types'

defineOptions({
  name: 'SncTab'
})

const props = withDefaults(defineProps<SncTabProps>(), {
  disabled: false,
  as: 'button'
})

const tabs = inject(SNC_TABS_KEY, null)

const active = computed(() => tabs?.isTabActive(props.value) ?? false)
const tabId = computed(() => tabs?.getTabId(props.value))
const panelId = computed(() => tabs?.getPanelId(props.value))

function onClick(): void {
  if (props.disabled) return
  tabs?.updateValue(props.value)
}

const { pt } = usePassThrough<SncTabPassThroughSections, SncTabProps>('tab', {
  props,
  pt: () => props.pt,
  state: () => ({ active: active.value })
})
</script>

<template>
  <component
    :is="as"
    :id="tabId"
    :type="as === 'button' ? 'button' : undefined"
    role="tab"
    :tabindex="disabled ? -1 : active || tabs?.activeValue.value === undefined ? 0 : -1"
    :disabled="as === 'button' && disabled ? true : undefined"
    :aria-selected="active ? 'true' : 'false'"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-controls="panelId"
    v-bind="
      pt('root', {
        class: ['snc-tab', { 'snc-tab-active': active, 'snc-disabled': disabled }]
      })
    "
    @click="onClick"
  >
    <slot :active="active" />
  </component>
</template>
