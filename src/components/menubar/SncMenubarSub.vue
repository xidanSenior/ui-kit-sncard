<script setup lang="ts">
import { computed } from 'vue'
import { SncIcon, SncIconChevronDown, SncIconChevronRight } from '../../icons'
import type { SncMenuItem } from '../../types'
import {
  filterVisibleMenuItems,
  getMenuItemKey,
  isMenuItemDisabled,
  resolveMenuItemHref,
  resolveMenuItemRel,
  resolveMenuLabel
} from '../../utils/menu'

defineOptions({
  name: 'SncMenubarSub'
})

const props = withDefaults(
  defineProps<{
    items: SncMenuItem[]
    root?: boolean
    level?: number
    activePath: string[]
    mobile?: boolean
    submenuZIndex?: number
    ariaLabel?: string
    ariaLabelledby?: string
    ptSection: (
      section:
        | 'rootList'
        | 'submenu'
        | 'separator'
        | 'item'
        | 'itemContent'
        | 'itemLink'
        | 'itemIcon'
        | 'itemLabel'
        | 'submenuIcon',
      attrs?: Record<string, unknown>,
      context?: Record<string, unknown>
    ) => Record<string, unknown>
  }>(),
  {
    root: false,
    level: 0,
    mobile: false
  }
)

const emit = defineEmits<{
  'item-click': [payload: { event: Event; item: SncMenuItem; key: string; level: number }]
  'item-mouseenter': [payload: { item: SncMenuItem; key: string; level: number }]
  'item-keydown': [payload: { event: KeyboardEvent; item: SncMenuItem; key: string; level: number }]
}>()

defineSlots<{
  item?: (props: {
    item: SncMenuItem
    root: boolean
    hasSubmenu: boolean
    label: string
    props: { action: { class: string; onClick: (e: Event) => void } }
  }) => unknown
}>()

const visibleItems = computed(() => filterVisibleMenuItems(props.items))

function hasSubmenu(item: SncMenuItem): boolean {
  return filterVisibleMenuItems(item.items).length > 0
}

function isExpanded(key: string): boolean {
  return props.activePath[props.level] === key
}

function onClick(event: Event, item: SncMenuItem, key: string): void {
  emit('item-click', { event, item, key, level: props.level })
}

function onMouseEnter(item: SncMenuItem, key: string): void {
  if (!props.mobile) {
    emit('item-mouseenter', { item, key, level: props.level })
  }
}

function onKeydown(event: KeyboardEvent, item: SncMenuItem, key: string): void {
  emit('item-keydown', { event, item, key, level: props.level })
}
</script>

<template>
  <ul
    :role="root ? 'menubar' : 'menu'"
    :aria-label="root ? ariaLabel : undefined"
    :aria-labelledby="root ? ariaLabelledby : undefined"
    v-bind="
      ptSection(root ? 'rootList' : 'submenu', {
        class: root ? 'snc-menubar-root-list' : 'snc-menubar-submenu',
        style:
          (!root || mobile) && submenuZIndex !== undefined ? { zIndex: submenuZIndex } : undefined
      })
    "
  >
    <template v-for="(item, index) in visibleItems" :key="getMenuItemKey(item, index)">
      <li
        v-if="item.separator"
        role="separator"
        v-bind="
          ptSection('separator', {
            class: ['snc-menubar-separator', item.class],
            style: item.style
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
                'snc-menubar-item',
                item.class,
                {
                  'snc-menubar-item-active': isExpanded(getMenuItemKey(item, index)),
                  'snc-disabled': isMenuItemDisabled(item)
                }
              ],
              style: item.style
            },
            { item, level }
          )
        "
        @mouseenter="onMouseEnter(item, getMenuItemKey(item, index))"
      >
        <div
          v-bind="ptSection('itemContent', { class: 'snc-menubar-item-content' }, { item, level })"
        >
          <slot
            name="item"
            :item="item"
            :root="root"
            :has-submenu="hasSubmenu(item)"
            :label="resolveMenuLabel(item)"
            :props="{
              action: {
                class: 'snc-menubar-item-link',
                onClick: (e: Event) => onClick(e, item, getMenuItemKey(item, index))
              }
            }"
          >
            <a
              v-if="item.url && !hasSubmenu(item)"
              :href="resolveMenuItemHref(item)"
              :target="item.target"
              :rel="resolveMenuItemRel(item)"
              role="menuitem"
              :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
              v-bind="ptSection('itemLink', { class: 'snc-menubar-item-link' }, { item, level })"
              @click="onClick($event, item, getMenuItemKey(item, index))"
              @keydown="onKeydown($event, item, getMenuItemKey(item, index))"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="ptSection('itemIcon', { class: 'snc-menubar-item-icon' }, { item, level })"
              />
              <span
                v-bind="
                  ptSection('itemLabel', { class: 'snc-menubar-item-label' }, { item, level })
                "
              >
                {{ resolveMenuLabel(item) }}
              </span>
            </a>
            <button
              v-else
              type="button"
              role="menuitem"
              :disabled="isMenuItemDisabled(item)"
              :aria-haspopup="hasSubmenu(item) ? 'menu' : undefined"
              :aria-expanded="
                hasSubmenu(item) ? isExpanded(getMenuItemKey(item, index)) : undefined
              "
              :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
              v-bind="ptSection('itemLink', { class: 'snc-menubar-item-link' }, { item, level })"
              @click="onClick($event, item, getMenuItemKey(item, index))"
              @keydown="onKeydown($event, item, getMenuItemKey(item, index))"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="ptSection('itemIcon', { class: 'snc-menubar-item-icon' }, { item, level })"
              />
              <span
                v-bind="
                  ptSection('itemLabel', { class: 'snc-menubar-item-label' }, { item, level })
                "
              >
                {{ resolveMenuLabel(item) }}
              </span>
              <SncIcon
                v-if="hasSubmenu(item)"
                :icon="root || mobile ? SncIconChevronDown : SncIconChevronRight"
                v-bind="
                  ptSection('submenuIcon', { class: 'snc-menubar-submenu-icon' }, { item, level })
                "
              />
            </button>
          </slot>
        </div>

        <SncMenubarSub
          v-if="hasSubmenu(item) && isExpanded(getMenuItemKey(item, index))"
          :items="item.items ?? []"
          :root="false"
          :level="level + 1"
          :active-path="activePath"
          :mobile="mobile"
          :submenu-z-index="submenuZIndex"
          :pt-section="ptSection"
          @item-click="emit('item-click', $event)"
          @item-mouseenter="emit('item-mouseenter', $event)"
          @item-keydown="emit('item-keydown', $event)"
        >
          <template v-if="$slots.item" #item="slotProps">
            <slot name="item" v-bind="slotProps" />
          </template>
        </SncMenubarSub>
      </li>
    </template>
  </ul>
</template>
