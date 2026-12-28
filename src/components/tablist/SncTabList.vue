<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconChevronLeft, SncIconChevronRight } from '../../icons'
import { SNC_TABS_KEY } from '../tabs/context'
import type { SncTabListPassThroughSections, SncTabListProps } from '../tabs/types'

defineOptions({
  name: 'SncTabList'
})

const props = defineProps<SncTabListProps>()

const tabs = inject(SNC_TABS_KEY, null)
const locale = useSncLocale()

const contentRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

const activeBarStyle = ref<Record<string, string>>({ width: '0px', left: '0px' })
const isPrevDisabled = ref(true)
const isNextDisabled = ref(false)

const showScrollButtons = computed(
  () => Boolean(tabs?.scrollable.value) && Boolean(tabs?.showNavigators.value)
)

function updateInkBar(): void {
  const listEl = listRef.value
  if (!listEl) return
  const activeTab = listEl.querySelector<HTMLElement>('.snc-tab-active')
  if (!activeTab) {
    activeBarStyle.value = { width: '0px', left: '0px' }
    return
  }
  activeBarStyle.value = {
    width: `${activeTab.offsetWidth}px`,
    left: `${activeTab.offsetLeft}px`
  }
}

function updateScrollButtons(): void {
  const el = contentRef.value
  if (!el) return
  isPrevDisabled.value = el.scrollLeft <= 1
  isNextDisabled.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
}

function scrollPrev(): void {
  const el = contentRef.value
  if (!el) return
  const step = Math.max(120, Math.round(el.clientWidth * 0.6))
  el.scrollLeft = Math.max(0, el.scrollLeft - step)
  updateScrollButtons()
}

function scrollNext(): void {
  const el = contentRef.value
  if (!el) return
  const step = Math.max(120, Math.round(el.clientWidth * 0.6))
  el.scrollLeft = Math.min(el.scrollWidth, el.scrollLeft + step)
  updateScrollButtons()
}

function onKeydown(event: KeyboardEvent): void {
  const listEl = listRef.value
  if (!listEl) return

  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(event.key)) return

  const tabEls = Array.from(
    listEl.querySelectorAll<HTMLElement>('[role="tab"]:not([aria-disabled="true"]):not(:disabled)')
  )
  if (tabEls.length === 0) return

  const currentIdx = tabEls.indexOf(document.activeElement as HTMLElement)
  let nextIdx = currentIdx

  if (event.key === 'ArrowRight') {
    nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % tabEls.length
  } else if (event.key === 'ArrowLeft') {
    nextIdx =
      currentIdx === -1 ? tabEls.length - 1 : (currentIdx - 1 + tabEls.length) % tabEls.length
  } else if (event.key === 'Home') {
    nextIdx = 0
  } else if (event.key === 'End') {
    nextIdx = tabEls.length - 1
  }

  const target = tabEls[nextIdx]
  if (target) {
    event.preventDefault()
    target.focus()
    if (tabs?.selectOnFocus.value) {
      target.click()
    }
  }
}

watch(
  () => tabs?.activeValue.value,
  () => {
    void nextTick(() => {
      updateInkBar()
      updateScrollButtons()
    })
  }
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  void nextTick(() => {
    updateInkBar()
    updateScrollButtons()
  })
  if (typeof ResizeObserver !== 'undefined' && contentRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateInkBar()
      updateScrollButtons()
    })
    resizeObserver.observe(contentRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

const { pt } = usePassThrough<SncTabListPassThroughSections, SncTabListProps>('tablist', {
  props,
  pt: () => props.pt
})
</script>

<template>
  <div v-bind="pt('root', { class: 'snc-tablist' })">
    <button
      v-if="showScrollButtons"
      type="button"
      :disabled="isPrevDisabled"
      :aria-label="locale.aria.previous"
      v-bind="
        pt('prevButton', {
          class: 'snc-tablist-nav-button snc-tablist-prev-button'
        })
      "
      @click="scrollPrev"
    >
      <SncIcon :icon="SncIconChevronLeft" />
    </button>

    <div
      ref="contentRef"
      v-bind="pt('content', { class: 'snc-tablist-content' })"
      @scroll="updateScrollButtons"
    >
      <div
        ref="listRef"
        role="tablist"
        v-bind="pt('tabList', { class: 'snc-tablist-tab-list' })"
        @keydown="onKeydown"
      >
        <slot />
        <span
          role="presentation"
          aria-hidden="true"
          v-bind="pt('activeBar', { class: 'snc-tablist-active-bar', style: activeBarStyle })"
        />
      </div>
    </div>

    <button
      v-if="showScrollButtons"
      type="button"
      :disabled="isNextDisabled"
      :aria-label="locale.aria.next"
      v-bind="
        pt('nextButton', {
          class: 'snc-tablist-nav-button snc-tablist-next-button'
        })
      "
      @click="scrollNext"
    >
      <SncIcon :icon="SncIconChevronRight" />
    </button>
  </div>
</template>
