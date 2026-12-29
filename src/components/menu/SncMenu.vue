<script setup lang="ts">
import { computed, nextTick, ref, useAttrs } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import type { SncMenuItem, SncPassThroughObject } from '../../types'
import { filterVisibleMenuItems, isMenuItemDisabled } from '../../utils/menu'
import MenuList from './MenuList.vue'
import type { SncMenuPassThroughSections, SncMenuProps } from './types'

defineOptions({
  name: 'SncMenu',
  inheritAttrs: false
})

const props = withDefaults(defineProps<SncMenuProps>(), {
  model: () => [],
  popup: false,
  appendTo: 'body',
  tabindex: 0
})

const emit = defineEmits<{
  show: []
  hide: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const attrs = useAttrs()
const containerRef = ref<HTMLElement | null>(null)
const menuListRef = ref<InstanceType<typeof MenuList> | null>(null)
const targetRef = ref<HTMLElement | null>(null)
const overlayVisible = ref(false)

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('menu')

const popupActive = computed(() => props.popup && overlayVisible.value)

const { floatingStyles, update: updatePosition } = useOverlayPosition(targetRef, containerRef, {
  placement: 'bottom-start',
  offset: 4,
  enabled: popupActive
})

useClickOutside(
  containerRef,
  () => {
    hide()
  },
  { ignore: [targetRef], enabled: popupActive }
)

useEscapeStack(popupActive, (event) => {
  event.preventDefault()
  hide(true)
})

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

const visibleItems = computed(() => filterVisibleMenuItems(props.model))

function resolveTarget(event?: Event, target?: HTMLElement): HTMLElement | null {
  if (target) return target
  if (event?.currentTarget instanceof HTMLElement) return event.currentTarget
  if (event?.target instanceof HTMLElement) return event.target
  return null
}

function show(event?: Event, target?: HTMLElement): void {
  if (!props.popup) return
  targetRef.value = resolveTarget(event, target)
  allocateZIndex()
  overlayVisible.value = true
  emit('show')
  void nextTick(async () => {
    await updatePosition()
    if (!overlayVisible.value) return
    await nextTick()
    menuListRef.value?.focusList()
  })
}

function hide(restoreFocus = false): void {
  if (!props.popup || !overlayVisible.value) return
  overlayVisible.value = false
  releaseZIndex()
  emit('hide')
  if (restoreFocus) {
    targetRef.value?.focus({ preventScroll: true })
  }
}

function toggle(event?: Event, target?: HTMLElement): void {
  if (!props.popup) return
  if (overlayVisible.value) {
    hide()
  } else {
    show(event, target)
  }
}

function onItemClick(event: Event, item: SncMenuItem): void {
  if (isMenuItemDisabled(item)) {
    event.preventDefault()
    return
  }

  if (item.command) {
    item.command({ originalEvent: event, item })
  }

  if (props.popup) {
    hide()
  }
}

function onListKeydown(event: KeyboardEvent): void {
  const listEl = menuListRef.value?.listRef
  if (!listEl) return

  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return

  const actionEls = Array.from(
    listEl.querySelectorAll<HTMLElement>(
      '.snc-menu-item-link:not([aria-disabled="true"]):not(:disabled)'
    )
  )
  if (actionEls.length === 0) return

  const currentIdx = actionEls.indexOf(document.activeElement as HTMLElement)
  let nextIdx = currentIdx

  if (event.key === 'ArrowDown') {
    nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % actionEls.length
  } else if (event.key === 'ArrowUp') {
    nextIdx =
      currentIdx === -1
        ? actionEls.length - 1
        : (currentIdx - 1 + actionEls.length) % actionEls.length
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = actionEls.length - 1
  }

  const nextEl = actionEls[nextIdx]
  if (nextEl) {
    event.preventDefault()
    nextEl.focus()
  }
}

const { pt } = usePassThrough<SncMenuPassThroughSections, SncMenuProps>('menu', {
  props,
  pt: () => props.pt,
  state: () => ({ overlayVisible: overlayVisible.value })
})

defineExpose({
  toggle,
  show,
  hide
})
</script>

<template>
  <Teleport v-if="popup" :to="teleportTarget" :disabled="teleportDisabled">
    <Transition name="snc-popover">
      <div
        v-if="overlayVisible"
        ref="containerRef"
        v-bind="
          pt(
            'root',
            mergePassThroughAttrs(
              { class: 'snc-menu snc-menu-overlay', style: { ...floatingStyles, zIndex } },
              attrs as SncPassThroughObject
            )
          )
        "
      >
        <MenuList
          ref="menuListRef"
          :items="visibleItems"
          :tabindex="tabindex"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          :pt-section="pt"
          :on-item-click="onItemClick"
          :on-list-keydown="onListKeydown"
          @focus="emit('focus', $event)"
          @blur="emit('blur', $event)"
        >
          <template v-if="$slots.start" #start>
            <slot name="start" />
          </template>
          <template v-if="$slots.submenulabel" #submenulabel="slotProps">
            <slot name="submenulabel" v-bind="slotProps" />
          </template>
          <template v-if="$slots.item" #item="slotProps">
            <slot name="item" v-bind="slotProps" />
          </template>
          <template v-if="$slots.end" #end>
            <slot name="end" />
          </template>
        </MenuList>
      </div>
    </Transition>
  </Teleport>

  <div
    v-else
    ref="containerRef"
    v-bind="pt('root', mergePassThroughAttrs({ class: 'snc-menu' }, attrs as SncPassThroughObject))"
  >
    <MenuList
      ref="menuListRef"
      :items="visibleItems"
      :tabindex="tabindex"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :pt-section="pt"
      :on-item-click="onItemClick"
      :on-list-keydown="onListKeydown"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
    >
      <template v-if="$slots.start" #start>
        <slot name="start" />
      </template>
      <template v-if="$slots.submenulabel" #submenulabel="slotProps">
        <slot name="submenulabel" v-bind="slotProps" />
      </template>
      <template v-if="$slots.item" #item="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>
      <template v-if="$slots.end" #end>
        <slot name="end" />
      </template>
    </MenuList>
  </div>
</template>
