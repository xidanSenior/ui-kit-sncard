<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconMenu } from '../../icons'
import type { SncMenuItem } from '../../types'
import { filterVisibleMenuItems, isMenuItemDisabled } from '../../utils/menu'
import SncMenubarSub from './SncMenubarSub.vue'
import type { SncMenubarPassThroughSections, SncMenubarProps } from './types'

defineOptions({
  name: 'SncMenubar'
})

const props = withDefaults(defineProps<SncMenubarProps>(), {
  model: () => [],
  breakpoint: '960px'
})

const locale = useSncLocale()

const rootRef = ref<HTMLElement | null>(null)
const activePath = ref<string[]>([])
const isMobileViewport = ref(false)
const mobileMenuActive = ref(false)

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('menu')

const hasOpenMenu = computed(() => activePath.value.length > 0 || mobileMenuActive.value)

watch(hasOpenMenu, (open, prev) => {
  if (open && !prev) {
    allocateZIndex()
  } else if (!open && prev) {
    releaseZIndex()
  }
})

function closeAll(): void {
  activePath.value = []
  mobileMenuActive.value = false
}

useClickOutside(rootRef, closeAll, { enabled: hasOpenMenu })

useEscapeStack(hasOpenMenu, (event) => {
  event.preventDefault()
  closeAll()
})

function focusMenuItemIn(listEl: Element | null, index: number | 'last'): void {
  if (!listEl) return
  const directItems = Array.from(listEl.children)
    .map((li) =>
      li.querySelector<HTMLElement>(
        ':scope > .snc-menubar-item-content > .snc-menubar-item-link:not(:disabled):not([aria-disabled="true"])'
      )
    )
    .filter((el): el is HTMLElement => el !== null)
  if (directItems.length === 0) return
  const target =
    index === 'last'
      ? directItems[directItems.length - 1]
      : directItems[((index % directItems.length) + directItems.length) % directItems.length]
  target?.focus()
}

function onItemKeydown(payload: {
  event: KeyboardEvent
  item: SncMenuItem
  key: string
  level: number
}): void {
  const { event, item, key, level } = payload
  const target = event.currentTarget as HTMLElement | null
  const currentLi = target?.closest('li.snc-menubar-item')
  const currentList = currentLi?.parentElement ?? null
  if (!currentLi || !currentList) return

  const siblingLinks = Array.from(currentList.children)
    .map((li) =>
      li.querySelector<HTMLElement>(
        ':scope > .snc-menubar-item-content > .snc-menubar-item-link:not(:disabled):not([aria-disabled="true"])'
      )
    )
    .filter((el): el is HTMLElement => el !== null)
  const currentIdx = target ? siblingLinks.indexOf(target) : -1
  const hasChildren = filterVisibleMenuItems(item.items).length > 0

  if (level === 0 && !isMobileViewport.value) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusMenuItemIn(currentList, currentIdx + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusMenuItemIn(currentList, currentIdx - 1)
    } else if (event.key === 'ArrowDown' && hasChildren) {
      event.preventDefault()
      activePath.value = [key]
      void nextTick(() => {
        const sub = currentLi.querySelector(':scope > .snc-menubar-submenu')
        focusMenuItemIn(sub, 0)
      })
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusMenuItemIn(currentList, 0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusMenuItemIn(currentList, 'last')
    }
    return
  }

  // Навигация внутри выпадающего подменю или мобильного списка
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    focusMenuItemIn(currentList, currentIdx + 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    focusMenuItemIn(currentList, currentIdx - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusMenuItemIn(currentList, 0)
  } else if (event.key === 'End') {
    event.preventDefault()
    focusMenuItemIn(currentList, 'last')
  } else if (event.key === 'ArrowRight' && hasChildren) {
    event.preventDefault()
    activePath.value = [...activePath.value.slice(0, level), key]
    void nextTick(() => {
      const sub = currentLi.querySelector(':scope > .snc-menubar-submenu')
      focusMenuItemIn(sub, 0)
    })
  } else if (event.key === 'ArrowLeft' && level > 0) {
    event.preventDefault()
    activePath.value = activePath.value.slice(0, level - 1)
    const parentLi = currentList.closest('li.snc-menubar-item')
    const parentLink = parentLi?.querySelector<HTMLElement>(
      ':scope > .snc-menubar-item-content > .snc-menubar-item-link'
    )
    parentLink?.focus()
  }
}

function onItemClick(payload: {
  event: Event
  item: SncMenuItem
  key: string
  level: number
}): void {
  const { event, item, key, level } = payload
  if (isMenuItemDisabled(item)) {
    event.preventDefault()
    return
  }

  const subItems = filterVisibleMenuItems(item.items)
  if (subItems.length > 0) {
    if (item.command) {
      item.command({ originalEvent: event, item })
    }
    const isSame = activePath.value[level] === key
    if (isSame) {
      activePath.value = activePath.value.slice(0, level)
    } else {
      activePath.value = [...activePath.value.slice(0, level), key]
    }
    return
  }

  if (item.command) {
    item.command({ originalEvent: event, item })
  }

  closeAll()
}

function onItemMouseEnter(payload: { item: SncMenuItem; key: string; level: number }): void {
  const { item, key, level } = payload
  if (isMenuItemDisabled(item)) return
  // Переключаем подменю по наведению, если уже открыто какое-то меню
  if (activePath.value.length > 0) {
    const subItems = filterVisibleMenuItems(item.items)
    if (subItems.length > 0) {
      activePath.value = [...activePath.value.slice(0, level), key]
    } else if (level === 0) {
      activePath.value = []
    }
  }
}

function toggleMobileMenu(): void {
  mobileMenuActive.value = !mobileMenuActive.value
  if (!mobileMenuActive.value) {
    activePath.value = []
  }
}

let mediaQuery: MediaQueryList | null = null

function onMediaChange(event: MediaQueryListEvent | MediaQueryList): void {
  isMobileViewport.value = event.matches
  if (!event.matches) {
    mobileMenuActive.value = false
  }
}

function setupMediaQuery(): void {
  cleanupMediaQuery()
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  mediaQuery = window.matchMedia(`(max-width: ${props.breakpoint})`)
  onMediaChange(mediaQuery)
  mediaQuery.addEventListener('change', onMediaChange)
}

function cleanupMediaQuery(): void {
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', onMediaChange)
    mediaQuery = null
  }
}

onMounted(setupMediaQuery)
onBeforeUnmount(cleanupMediaQuery)

watch(() => props.breakpoint, setupMediaQuery)

const { pt } = usePassThrough<SncMenubarPassThroughSections, SncMenubarProps>('menubar', {
  props,
  pt: () => props.pt,
  state: () => ({
    mobileActive: mobileMenuActive.value,
    isMobile: isMobileViewport.value
  })
})
</script>

<template>
  <nav
    ref="rootRef"
    :aria-label="ariaLabel ?? locale.aria.navigation"
    v-bind="
      pt('root', {
        class: [
          'snc-menubar',
          {
            'snc-menubar-mobile': isMobileViewport,
            'snc-menubar-mobile-active': mobileMenuActive
          }
        ]
      })
    "
  >
    <div v-if="$slots.start" v-bind="pt('start', { class: 'snc-menubar-start' })">
      <slot name="start" />
    </div>

    <button
      v-if="isMobileViewport"
      type="button"
      :aria-expanded="mobileMenuActive"
      :aria-label="locale.aria.navigation"
      v-bind="pt('button', { class: 'snc-menubar-button' })"
      @click="toggleMobileMenu"
    >
      <slot name="menubutton" :toggle-callback="toggleMobileMenu">
        <SncIcon :icon="SncIconMenu" />
      </slot>
    </button>

    <SncMenubarSub
      v-if="!isMobileViewport || mobileMenuActive"
      :items="model"
      root
      :level="0"
      :active-path="activePath"
      :mobile="isMobileViewport"
      :submenu-z-index="zIndex"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :pt-section="pt"
      @item-click="onItemClick"
      @item-mouseenter="onItemMouseEnter"
      @item-keydown="onItemKeydown"
    >
      <template v-if="$slots.item" #item="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>
    </SncMenubarSub>

    <div v-if="$slots.end" v-bind="pt('end', { class: 'snc-menubar-end' })">
      <slot name="end" />
    </div>
  </nav>
</template>
