<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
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
import type { SncMenuPassThroughSections, SncMenuProps } from './types'

defineOptions({
  name: 'SncMenu'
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

const containerRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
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

const teleportTarget = computed(() => (props.appendTo === 'self' ? undefined : props.appendTo))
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
  void nextTick(() => {
    updatePosition()
    listRef.value?.focus()
  })
}

function hide(restoreFocus = false): void {
  if (!props.popup || !overlayVisible.value) return
  overlayVisible.value = false
  releaseZIndex()
  emit('hide')
  if (restoreFocus) {
    targetRef.value?.focus()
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
  const listEl = listRef.value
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
          pt('root', {
            class: 'snc-menu snc-menu-overlay',
            style: { ...floatingStyles, zIndex }
          })
        "
      >
        <div v-if="$slots.start" v-bind="pt('start', { class: 'snc-menu-start' })">
          <slot name="start" />
        </div>

        <ul
          ref="listRef"
          role="menu"
          :tabindex="tabindex"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          v-bind="pt('list', { class: 'snc-menu-list' })"
          @keydown="onListKeydown"
          @focus="emit('focus', $event)"
          @blur="emit('blur', $event)"
        >
          <template v-for="(item, idx) in visibleItems" :key="getMenuItemKey(item, idx)">
            <li
              v-if="item.separator"
              role="separator"
              v-bind="
                pt('separator', { class: ['snc-menu-separator', item.class], style: item.style })
              "
            />
            <template v-else-if="item.items && item.items.length > 0">
              <li
                role="none"
                v-bind="
                  pt('submenuLabel', {
                    class: ['snc-menu-submenu-label', item.class],
                    style: item.style
                  })
                "
              >
                <slot name="submenulabel" :item="item">
                  {{ resolveMenuLabel(item) }}
                </slot>
              </li>
              <template
                v-for="(child, childIdx) in filterVisibleMenuItems(item.items)"
                :key="getMenuItemKey(child, childIdx)"
              >
                <li
                  v-if="child.separator"
                  role="separator"
                  v-bind="
                    pt('separator', {
                      class: ['snc-menu-separator', child.class],
                      style: child.style
                    })
                  "
                />
                <li
                  v-else
                  role="none"
                  v-bind="
                    pt(
                      'item',
                      {
                        class: [
                          'snc-menu-item',
                          child.class,
                          { 'snc-disabled': isMenuItemDisabled(child) }
                        ],
                        style: child.style
                      },
                      { item: child }
                    )
                  "
                >
                  <div
                    v-bind="pt('itemContent', { class: 'snc-menu-item-content' }, { item: child })"
                  >
                    <slot
                      name="item"
                      :item="child"
                      :label="resolveMenuLabel(child)"
                      :props="{
                        action: {
                          class: 'snc-menu-item-link',
                          onClick: (e: Event) => onItemClick(e, child)
                        }
                      }"
                    >
                      <a
                        v-if="child.url"
                        :href="resolveMenuItemHref(child)"
                        :target="child.target"
                        :rel="resolveMenuItemRel(child)"
                        role="menuitem"
                        :aria-disabled="isMenuItemDisabled(child) ? 'true' : undefined"
                        v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                        @click="onItemClick($event, child)"
                      >
                        <SncIcon
                          v-if="child.icon"
                          :icon="child.icon"
                          v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                        />
                        <span
                          v-bind="
                            pt('itemLabel', { class: 'snc-menu-item-label' }, { item: child })
                          "
                        >
                          {{ resolveMenuLabel(child) }}
                        </span>
                      </a>
                      <button
                        v-else
                        type="button"
                        role="menuitem"
                        :disabled="isMenuItemDisabled(child)"
                        :aria-disabled="isMenuItemDisabled(child) ? 'true' : undefined"
                        v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                        @click="onItemClick($event, child)"
                      >
                        <SncIcon
                          v-if="child.icon"
                          :icon="child.icon"
                          v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                        />
                        <span
                          v-bind="
                            pt('itemLabel', { class: 'snc-menu-item-label' }, { item: child })
                          "
                        >
                          {{ resolveMenuLabel(child) }}
                        </span>
                      </button>
                    </slot>
                  </div>
                </li>
              </template>
            </template>
            <li
              v-else
              role="none"
              v-bind="
                pt(
                  'item',
                  {
                    class: [
                      'snc-menu-item',
                      item.class,
                      { 'snc-disabled': isMenuItemDisabled(item) }
                    ],
                    style: item.style
                  },
                  { item }
                )
              "
            >
              <div v-bind="pt('itemContent', { class: 'snc-menu-item-content' }, { item })">
                <slot
                  name="item"
                  :item="item"
                  :label="resolveMenuLabel(item)"
                  :props="{
                    action: {
                      class: 'snc-menu-item-link',
                      onClick: (e: Event) => onItemClick(e, item)
                    }
                  }"
                >
                  <a
                    v-if="item.url"
                    :href="resolveMenuItemHref(item)"
                    :target="item.target"
                    :rel="resolveMenuItemRel(item)"
                    role="menuitem"
                    :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
                    v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item })"
                    @click="onItemClick($event, item)"
                  >
                    <SncIcon
                      v-if="item.icon"
                      :icon="item.icon"
                      v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
                    />
                    <span v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                      {{ resolveMenuLabel(item) }}
                    </span>
                  </a>
                  <button
                    v-else
                    type="button"
                    role="menuitem"
                    :disabled="isMenuItemDisabled(item)"
                    :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
                    v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item })"
                    @click="onItemClick($event, item)"
                  >
                    <SncIcon
                      v-if="item.icon"
                      :icon="item.icon"
                      v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
                    />
                    <span v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                      {{ resolveMenuLabel(item) }}
                    </span>
                  </button>
                </slot>
              </div>
            </li>
          </template>
        </ul>

        <div v-if="$slots.end" v-bind="pt('end', { class: 'snc-menu-end' })">
          <slot name="end" />
        </div>
      </div>
    </Transition>
  </Teleport>

  <div v-else ref="containerRef" v-bind="pt('root', { class: 'snc-menu' })">
    <div v-if="$slots.start" v-bind="pt('start', { class: 'snc-menu-start' })">
      <slot name="start" />
    </div>

    <ul
      ref="listRef"
      role="menu"
      :tabindex="tabindex"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="pt('list', { class: 'snc-menu-list' })"
      @keydown="onListKeydown"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
    >
      <template v-for="(item, idx) in visibleItems" :key="getMenuItemKey(item, idx)">
        <li
          v-if="item.separator"
          role="separator"
          v-bind="pt('separator', { class: ['snc-menu-separator', item.class], style: item.style })"
        />
        <template v-else-if="item.items && item.items.length > 0">
          <li
            role="none"
            v-bind="
              pt('submenuLabel', {
                class: ['snc-menu-submenu-label', item.class],
                style: item.style
              })
            "
          >
            <slot name="submenulabel" :item="item">
              {{ resolveMenuLabel(item) }}
            </slot>
          </li>
          <template
            v-for="(child, childIdx) in filterVisibleMenuItems(item.items)"
            :key="getMenuItemKey(child, childIdx)"
          >
            <li
              v-if="child.separator"
              role="separator"
              v-bind="
                pt('separator', {
                  class: ['snc-menu-separator', child.class],
                  style: child.style
                })
              "
            />
            <li
              v-else
              role="none"
              v-bind="
                pt(
                  'item',
                  {
                    class: [
                      'snc-menu-item',
                      child.class,
                      { 'snc-disabled': isMenuItemDisabled(child) }
                    ],
                    style: child.style
                  },
                  { item: child }
                )
              "
            >
              <div v-bind="pt('itemContent', { class: 'snc-menu-item-content' }, { item: child })">
                <slot
                  name="item"
                  :item="child"
                  :label="resolveMenuLabel(child)"
                  :props="{
                    action: {
                      class: 'snc-menu-item-link',
                      onClick: (e: Event) => onItemClick(e, child)
                    }
                  }"
                >
                  <a
                    v-if="child.url"
                    :href="resolveMenuItemHref(child)"
                    :target="child.target"
                    :rel="resolveMenuItemRel(child)"
                    role="menuitem"
                    :aria-disabled="isMenuItemDisabled(child) ? 'true' : undefined"
                    v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                    @click="onItemClick($event, child)"
                  >
                    <SncIcon
                      v-if="child.icon"
                      :icon="child.icon"
                      v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                    />
                    <span
                      v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item: child })"
                    >
                      {{ resolveMenuLabel(child) }}
                    </span>
                  </a>
                  <button
                    v-else
                    type="button"
                    role="menuitem"
                    :disabled="isMenuItemDisabled(child)"
                    :aria-disabled="isMenuItemDisabled(child) ? 'true' : undefined"
                    v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                    @click="onItemClick($event, child)"
                  >
                    <SncIcon
                      v-if="child.icon"
                      :icon="child.icon"
                      v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                    />
                    <span
                      v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item: child })"
                    >
                      {{ resolveMenuLabel(child) }}
                    </span>
                  </button>
                </slot>
              </div>
            </li>
          </template>
        </template>
        <li
          v-else
          role="none"
          v-bind="
            pt(
              'item',
              {
                class: ['snc-menu-item', item.class, { 'snc-disabled': isMenuItemDisabled(item) }],
                style: item.style
              },
              { item }
            )
          "
        >
          <div v-bind="pt('itemContent', { class: 'snc-menu-item-content' }, { item })">
            <slot
              name="item"
              :item="item"
              :label="resolveMenuLabel(item)"
              :props="{
                action: {
                  class: 'snc-menu-item-link',
                  onClick: (e: Event) => onItemClick(e, item)
                }
              }"
            >
              <a
                v-if="item.url"
                :href="resolveMenuItemHref(item)"
                :target="item.target"
                :rel="resolveMenuItemRel(item)"
                role="menuitem"
                :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
                v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item })"
                @click="onItemClick($event, item)"
              >
                <SncIcon
                  v-if="item.icon"
                  :icon="item.icon"
                  v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
                />
                <span v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                  {{ resolveMenuLabel(item) }}
                </span>
              </a>
              <button
                v-else
                type="button"
                role="menuitem"
                :disabled="isMenuItemDisabled(item)"
                :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
                v-bind="pt('itemLink', { class: 'snc-menu-item-link' }, { item })"
                @click="onItemClick($event, item)"
              >
                <SncIcon
                  v-if="item.icon"
                  :icon="item.icon"
                  v-bind="pt('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
                />
                <span v-bind="pt('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                  {{ resolveMenuLabel(item) }}
                </span>
              </button>
            </slot>
          </div>
        </li>
      </template>
    </ul>

    <div v-if="$slots.end" v-bind="pt('end', { class: 'snc-menu-end' })">
      <slot name="end" />
    </div>
  </div>
</template>
