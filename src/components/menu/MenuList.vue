<script setup lang="ts">
import { ref } from 'vue'
import { SncIcon } from '../../icons'
import type { SncMenuItem, SncPassThroughObject } from '../../types'
import {
  filterVisibleMenuItems,
  getMenuItemKey,
  isMenuItemDisabled,
  resolveMenuItemHref,
  resolveMenuItemRel,
  resolveMenuLabel
} from '../../utils/menu'
import type { SncMenuPassThroughSections } from './types'

defineOptions({
  name: 'MenuList'
})

defineProps<{
  items: SncMenuItem[]
  tabindex: number
  ariaLabel?: string
  ariaLabelledby?: string
  ptSection: (
    section: SncMenuPassThroughSections,
    baseAttrs?: SncPassThroughObject,
    extraContext?: Record<string, unknown>
  ) => SncPassThroughObject
  onItemClick: (event: Event, item: SncMenuItem) => void
  onListKeydown: (event: KeyboardEvent) => void
}>()

const emit = defineEmits<{
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const listRef = ref<HTMLElement | null>(null)

function focusList(): void {
  listRef.value?.focus({ preventScroll: true })
}

defineExpose({
  listRef,
  focusList
})
</script>

<template>
  <div v-if="$slots.start" v-bind="ptSection('start', { class: 'snc-menu-start' })">
    <slot name="start" />
  </div>

  <ul
    ref="listRef"
    role="menu"
    :tabindex="tabindex"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="ptSection('list', { class: 'snc-menu-list' })"
    @keydown="onListKeydown"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
  >
    <template v-for="(item, idx) in items" :key="getMenuItemKey(item, idx)">
      <li
        v-if="item.separator"
        role="separator"
        v-bind="
          ptSection('separator', { class: ['snc-menu-separator', item.class], style: item.style })
        "
      />
      <template v-else-if="item.items && item.items.length > 0">
        <li
          role="none"
          v-bind="
            ptSection('submenuLabel', {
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
              ptSection('separator', {
                class: ['snc-menu-separator', child.class],
                style: child.style
              })
            "
          />
          <li
            v-else
            role="none"
            v-bind="
              ptSection(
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
              v-bind="ptSection('itemContent', { class: 'snc-menu-item-content' }, { item: child })"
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
                  v-bind="ptSection('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                  @click="onItemClick($event, child)"
                >
                  <SncIcon
                    v-if="child.icon"
                    :icon="child.icon"
                    v-bind="ptSection('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                  />
                  <span
                    v-bind="
                      ptSection('itemLabel', { class: 'snc-menu-item-label' }, { item: child })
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
                  v-bind="ptSection('itemLink', { class: 'snc-menu-item-link' }, { item: child })"
                  @click="onItemClick($event, child)"
                >
                  <SncIcon
                    v-if="child.icon"
                    :icon="child.icon"
                    v-bind="ptSection('itemIcon', { class: 'snc-menu-item-icon' }, { item: child })"
                  />
                  <span
                    v-bind="
                      ptSection('itemLabel', { class: 'snc-menu-item-label' }, { item: child })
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
          ptSection(
            'item',
            {
              class: ['snc-menu-item', item.class, { 'snc-disabled': isMenuItemDisabled(item) }],
              style: item.style
            },
            { item }
          )
        "
      >
        <div v-bind="ptSection('itemContent', { class: 'snc-menu-item-content' }, { item })">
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
              v-bind="ptSection('itemLink', { class: 'snc-menu-item-link' }, { item })"
              @click="onItemClick($event, item)"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="ptSection('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
              />
              <span v-bind="ptSection('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                {{ resolveMenuLabel(item) }}
              </span>
            </a>
            <button
              v-else
              type="button"
              role="menuitem"
              :disabled="isMenuItemDisabled(item)"
              :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
              v-bind="ptSection('itemLink', { class: 'snc-menu-item-link' }, { item })"
              @click="onItemClick($event, item)"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="ptSection('itemIcon', { class: 'snc-menu-item-icon' }, { item })"
              />
              <span v-bind="ptSection('itemLabel', { class: 'snc-menu-item-label' }, { item })">
                {{ resolveMenuLabel(item) }}
              </span>
            </button>
          </slot>
        </div>
      </li>
    </template>
  </ul>

  <div v-if="$slots.end" v-bind="ptSection('end', { class: 'snc-menu-end' })">
    <slot name="end" />
  </div>
</template>
