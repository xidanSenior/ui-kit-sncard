<script setup lang="ts">
import { computed } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconChevronRight, SncIconHome } from '../../icons'
import type { SncMenuItem } from '../../types'
import {
  filterVisibleMenuItems,
  getMenuItemKey,
  isMenuItemDisabled,
  resolveMenuItemHref,
  resolveMenuItemRel,
  resolveMenuLabel
} from '../../utils/menu'
import type { SncBreadcrumbPassThroughSections, SncBreadcrumbProps } from './types'

defineOptions({
  name: 'SncBreadcrumb'
})

const props = withDefaults(defineProps<SncBreadcrumbProps>(), {
  model: () => []
})

const locale = useSncLocale()

const visibleItems = computed(() => filterVisibleMenuItems(props.model))
const resolvedAriaLabel = computed(() => props.ariaLabel ?? locale.value.aria.navigation)

const resolvedHome = computed<SncMenuItem | null>(() => {
  if (!props.home) return null
  if (props.home.visible === false) return null
  if (typeof props.home.visible === 'function' && !props.home.visible()) return null
  return props.home
})

function onItemClick(event: Event, item: SncMenuItem): void {
  if (isMenuItemDisabled(item)) {
    event.preventDefault()
    return
  }
  if (item.command) {
    item.command({ originalEvent: event, item })
  }
}

const { pt } = usePassThrough<SncBreadcrumbPassThroughSections, SncBreadcrumbProps>('breadcrumb', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <nav :aria-label="resolvedAriaLabel" v-bind="pt('root', { class: 'snc-breadcrumb' })">
    <ol v-bind="pt('list', { class: 'snc-breadcrumb-list' })">
      <li
        v-if="resolvedHome"
        v-bind="
          pt('homeItem', {
            class: [
              'snc-breadcrumb-home-item',
              resolvedHome.class,
              { 'snc-disabled': isMenuItemDisabled(resolvedHome) }
            ],
            style: resolvedHome.style
          })
        "
      >
        <slot
          name="item"
          :item="resolvedHome"
          :label="resolveMenuLabel(resolvedHome)"
          :props="{
            action: {
              class: 'snc-breadcrumb-item-link',
              onClick: (e: Event) => onItemClick(e, resolvedHome!)
            }
          }"
        >
          <a
            v-if="resolvedHome.url"
            :href="resolveMenuItemHref(resolvedHome)"
            :target="resolvedHome.target"
            :rel="resolveMenuItemRel(resolvedHome)"
            :aria-label="resolveMenuLabel(resolvedHome) || locale.aria.home || 'Главная'"
            :aria-disabled="isMenuItemDisabled(resolvedHome) ? 'true' : undefined"
            v-bind="pt('itemLink', { class: 'snc-breadcrumb-item-link' }, { item: resolvedHome })"
            @click="onItemClick($event, resolvedHome)"
          >
            <SncIcon
              :icon="resolvedHome.icon ?? SncIconHome"
              v-bind="pt('itemIcon', { class: 'snc-breadcrumb-item-icon' }, { item: resolvedHome })"
            />
            <span
              v-if="resolveMenuLabel(resolvedHome)"
              v-bind="
                pt('itemLabel', { class: 'snc-breadcrumb-item-label' }, { item: resolvedHome })
              "
            >
              {{ resolveMenuLabel(resolvedHome) }}
            </span>
          </a>
          <button
            v-else
            type="button"
            :disabled="isMenuItemDisabled(resolvedHome)"
            :aria-label="resolveMenuLabel(resolvedHome) || locale.aria.home || 'Главная'"
            v-bind="pt('itemLink', { class: 'snc-breadcrumb-item-link' }, { item: resolvedHome })"
            @click="onItemClick($event, resolvedHome)"
          >
            <SncIcon
              :icon="resolvedHome.icon ?? SncIconHome"
              v-bind="pt('itemIcon', { class: 'snc-breadcrumb-item-icon' }, { item: resolvedHome })"
            />
            <span
              v-if="resolveMenuLabel(resolvedHome)"
              v-bind="
                pt('itemLabel', { class: 'snc-breadcrumb-item-label' }, { item: resolvedHome })
              "
            >
              {{ resolveMenuLabel(resolvedHome) }}
            </span>
          </button>
        </slot>
      </li>

      <template v-for="(item, index) in visibleItems" :key="getMenuItemKey(item, index)">
        <li
          v-if="resolvedHome || index > 0"
          aria-hidden="true"
          v-bind="pt('separator', { class: 'snc-breadcrumb-separator' })"
        >
          <slot name="separator">
            <SncIcon :icon="SncIconChevronRight" />
          </slot>
        </li>

        <li
          v-bind="
            pt(
              'item',
              {
                class: [
                  'snc-breadcrumb-item',
                  item.class,
                  { 'snc-disabled': isMenuItemDisabled(item) }
                ],
                style: item.style
              },
              { item, index }
            )
          "
        >
          <slot
            name="item"
            :item="item"
            :label="resolveMenuLabel(item)"
            :props="{
              action: {
                class: 'snc-breadcrumb-item-link',
                onClick: (e: Event) => onItemClick(e, item)
              }
            }"
          >
            <a
              v-if="item.url"
              :href="resolveMenuItemHref(item)"
              :target="item.target"
              :rel="resolveMenuItemRel(item)"
              :aria-current="index === visibleItems.length - 1 ? 'page' : undefined"
              :aria-disabled="isMenuItemDisabled(item) ? 'true' : undefined"
              v-bind="pt('itemLink', { class: 'snc-breadcrumb-item-link' }, { item, index })"
              @click="onItemClick($event, item)"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="pt('itemIcon', { class: 'snc-breadcrumb-item-icon' }, { item, index })"
              />
              <span
                v-bind="pt('itemLabel', { class: 'snc-breadcrumb-item-label' }, { item, index })"
              >
                {{ resolveMenuLabel(item) }}
              </span>
            </a>
            <button
              v-else-if="item.command"
              type="button"
              :disabled="isMenuItemDisabled(item)"
              :aria-current="index === visibleItems.length - 1 ? 'page' : undefined"
              v-bind="pt('itemLink', { class: 'snc-breadcrumb-item-link' }, { item, index })"
              @click="onItemClick($event, item)"
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="pt('itemIcon', { class: 'snc-breadcrumb-item-icon' }, { item, index })"
              />
              <span
                v-bind="pt('itemLabel', { class: 'snc-breadcrumb-item-label' }, { item, index })"
              >
                {{ resolveMenuLabel(item) }}
              </span>
            </button>
            <span
              v-else
              :aria-current="index === visibleItems.length - 1 ? 'page' : undefined"
              v-bind="
                pt(
                  'itemLink',
                  { class: 'snc-breadcrumb-item-link snc-breadcrumb-item-static' },
                  { item, index }
                )
              "
            >
              <SncIcon
                v-if="item.icon"
                :icon="item.icon"
                v-bind="pt('itemIcon', { class: 'snc-breadcrumb-item-icon' }, { item, index })"
              />
              <span
                v-bind="pt('itemLabel', { class: 'snc-breadcrumb-item-label' }, { item, index })"
              >
                {{ resolveMenuLabel(item) }}
              </span>
            </span>
          </slot>
        </li>
      </template>
    </ol>
  </nav>
</template>
