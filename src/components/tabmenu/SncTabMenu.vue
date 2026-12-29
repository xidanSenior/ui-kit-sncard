<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { SncIcon } from '../../icons'
import type { SncMenuItem } from '../../types'
import {
  filterVisibleMenuItems,
  getMenuItemKey,
  isMenuItemDisabled,
  resolveMenuItemHref,
  resolveMenuItemRel,
  resolveMenuLabel
} from '../../utils/menu'
import type {
  SncTabMenuPassThroughSections,
  SncTabMenuProps,
  SncTabMenuTabChangeEvent
} from './types'

defineOptions({
  name: 'SncTabMenu'
})

const props = withDefaults(defineProps<SncTabMenuProps>(), {
  activeIndex: 0
})

const emit = defineEmits<{
  'update:activeIndex': [index: number]
  'tab-change': [event: SncTabMenuTabChangeEvent]
}>()

const listRef = ref<HTMLElement | null>(null)
const internalIndex = ref(props.activeIndex)
const activeBarStyle = ref<Record<string, string>>({ width: '0px', left: '0px' })

watch(
  () => props.activeIndex,
  (next) => {
    internalIndex.value = next
  }
)

const visibleItems = computed(() => filterVisibleMenuItems(props.model))

const firstFocusableIndex = computed(() =>
  visibleItems.value.findIndex((item) => !isMenuItemDisabled(item))
)

const hasValidActiveTab = computed(() => {
  const active = visibleItems.value[internalIndex.value]
  return Boolean(active) && !isMenuItemDisabled(active!)
})

function getItemTabIndex(item: SncMenuItem, index: number): number {
  if (isMenuItemDisabled(item)) return -1
  if (hasValidActiveTab.value) return internalIndex.value === index ? 0 : -1
  return index === firstFocusableIndex.value ? 0 : -1
}

function updateActiveBar(): void {
  const listEl = listRef.value
  if (!listEl) return
  const activeItem = listEl.querySelector<HTMLElement>('.snc-tabmenu-item-active')
  if (!activeItem) {
    activeBarStyle.value = { width: '0px', left: '0px' }
    return
  }
  activeBarStyle.value = {
    width: `${activeItem.offsetWidth}px`,
    left: `${activeItem.offsetLeft}px`
  }
}

function onItemClick(event: Event, item: SncMenuItem, index: number): void {
  if (isMenuItemDisabled(item)) {
    event.preventDefault()
    return
  }

  if (item.command) {
    item.command({ originalEvent: event, item })
  }

  internalIndex.value = index
  emit('update:activeIndex', index)
  emit('tab-change', { originalEvent: event, index })
}

function onKeydown(event: KeyboardEvent): void {
  const listEl = listRef.value
  if (!listEl) return
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(event.key)) return

  const links = Array.from(
    listEl.querySelectorAll<HTMLElement>('.snc-tabmenu-item-link:not([aria-disabled="true"])')
  )
  if (links.length === 0) return

  const currentIdx = links.indexOf(document.activeElement as HTMLElement)
  let nextIdx = currentIdx
  if (event.key === 'ArrowRight') {
    nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % links.length
  } else if (event.key === 'ArrowLeft') {
    nextIdx = currentIdx === -1 ? links.length - 1 : (currentIdx - 1 + links.length) % links.length
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = links.length - 1
  }

  const target = links[nextIdx]
  if (target) {
    event.preventDefault()
    target.focus()
  }
}

watch(
  [internalIndex, visibleItems],
  () => {
    void nextTick(updateActiveBar)
  },
  { deep: false }
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  void nextTick(updateActiveBar)
  if (typeof ResizeObserver !== 'undefined' && listRef.value) {
    resizeObserver = new ResizeObserver(updateActiveBar)
    resizeObserver.observe(listRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

const { pt } = usePassThrough<SncTabMenuPassThroughSections, SncTabMenuProps>('tabmenu', {
  props,
  pt: () => props.pt,
  state: () => ({ activeIndex: internalIndex.value })
})
</script>

<template>
  <nav v-bind="pt('root', { class: 'snc-tabmenu' })" :aria-label="ariaLabel">
    <ul
      ref="listRef"
      role="menubar"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('tablist', { class: 'snc-tabmenu-tablist' })"
      @keydown="onKeydown"
    >
      <li
        v-for="(item, index) in visibleItems"
        :key="getMenuItemKey(item, index)"
        role="none"
        v-bind="
          pt(
            'item',
            {
              class: [
                'snc-tabmenu-item',
                item.class,
                {
                  'snc-tabmenu-item-active': internalIndex === index,
                  'snc-disabled': isMenuItemDisabled(item)
                }
              ],
              style: item.style
            },
            { item, index, active: internalIndex === index }
          )
        "
      >
        <slot
          name="item"
          :item="item"
          :index="index"
          :active="internalIndex === index"
          :label="resolveMenuLabel(item)"
          :props="{
            action: {
              class: 'snc-tabmenu-item-link',
              onClick: (e: Event) => onItemClick(e, item, index)
            }
          }"
        >
          <a
            v-if="item.url"
            :href="resolveMenuItemHref(item)"
            :target="item.target"
            :rel="resolveMenuItemRel(item)"
            role="menuitem"
            :tabindex="getItemTabIndex(item, index)"
            :aria-current="internalIndex === index ? 'page' : undefined"
            :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
            v-bind="pt('itemLink', { class: 'snc-tabmenu-item-link' }, { item, index })"
            @click="onItemClick($event, item, index)"
          >
            <SncIcon
              v-if="item.icon"
              :icon="item.icon"
              v-bind="pt('itemIcon', { class: 'snc-tabmenu-item-icon' }, { item, index })"
            />
            <span v-bind="pt('itemLabel', { class: 'snc-tabmenu-item-label' }, { item, index })">
              {{ resolveMenuLabel(item) }}
            </span>
          </a>
          <button
            v-else
            type="button"
            role="menuitem"
            :disabled="isMenuItemDisabled(item)"
            :tabindex="getItemTabIndex(item, index)"
            :aria-current="internalIndex === index ? 'page' : undefined"
            :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
            v-bind="pt('itemLink', { class: 'snc-tabmenu-item-link' }, { item, index })"
            @click="onItemClick($event, item, index)"
          >
            <SncIcon
              v-if="item.icon"
              :icon="item.icon"
              v-bind="pt('itemIcon', { class: 'snc-tabmenu-item-icon' }, { item, index })"
            />
            <span v-bind="pt('itemLabel', { class: 'snc-tabmenu-item-label' }, { item, index })">
              {{ resolveMenuLabel(item) }}
            </span>
          </button>
        </slot>
      </li>
      <li
        role="presentation"
        aria-hidden="true"
        v-bind="pt('activeBar', { class: 'snc-tabmenu-active-bar', style: activeBarStyle })"
      />
    </ul>
  </nav>
</template>
