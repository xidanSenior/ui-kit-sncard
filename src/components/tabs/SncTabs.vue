<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { useId } from '../../composables/useId'
import { usePassThrough } from '../../composables/usePassThrough'
import { SNC_TABS_KEY } from './context'
import type { SncTabsPassThroughSections, SncTabsProps, SncTabsValue } from './types'

defineOptions({
  name: 'SncTabs'
})

const props = withDefaults(defineProps<SncTabsProps>(), {
  scrollable: false,
  lazy: false,
  keepAlive: false,
  showNavigators: true,
  selectOnFocus: false
})

const emit = defineEmits<{
  'update:value': [value: SncTabsValue]
}>()

const baseId = useId(undefined, 'snc-tabs')
const internalValue = ref<SncTabsValue | undefined>(props.value)

watch(
  () => props.value,
  (next) => {
    internalValue.value = next
  }
)

const activeValue = computed(() => (props.value !== undefined ? props.value : internalValue.value))

function updateValue(next: SncTabsValue): void {
  if (activeValue.value === next) return
  internalValue.value = next
  emit('update:value', next)
}

function isTabActive(val: SncTabsValue): boolean {
  return activeValue.value === val
}

function getTabId(val: SncTabsValue): string {
  return `${baseId}-tab-${String(val)}`
}

function getPanelId(val: SncTabsValue): string {
  return `${baseId}-tabpanel-${String(val)}`
}

provide(SNC_TABS_KEY, {
  activeValue,
  scrollable: computed(() => props.scrollable),
  lazy: computed(() => props.lazy),
  keepAlive: computed(() => props.keepAlive),
  showNavigators: computed(() => props.showNavigators),
  selectOnFocus: computed(() => props.selectOnFocus),
  baseId,
  updateValue,
  isTabActive,
  getTabId,
  getPanelId
})

const { pt } = usePassThrough<SncTabsPassThroughSections, SncTabsProps>('tabs', {
  props,
  pt: () => props.pt,
  state: () => ({ activeValue: activeValue.value })
})
</script>

<template>
  <div
    v-bind="
      pt('root', {
        class: ['snc-tabs', { 'snc-tabs-scrollable': scrollable }]
      })
    "
  >
    <slot />
  </div>
</template>
