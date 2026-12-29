<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import {
  SncIconChevronDown,
  SncIconChevronLeft,
  SncIconChevronRight,
  SncIconChevronUp
} from '../../icons'
import type {
  SncCarouselPassThroughSections,
  SncCarouselProps,
  SncCarouselResponsiveOption
} from './types'

defineOptions({
  name: 'SncCarousel'
})

const props = withDefaults(defineProps<SncCarouselProps>(), {
  value: () => [],
  page: 0,
  numVisible: 1,
  numScroll: 1,
  orientation: 'horizontal',
  verticalViewPortHeight: '300px',
  circular: false,
  autoplayInterval: 0,
  showNavigators: true,
  showIndicators: true
})

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const locale = useSncLocale()

const currentPage = ref(props.page)
const activeResponsiveIndex = ref(-1)
const isPaused = ref(false)
const touchStartPos = ref<{ x: number; y: number } | null>(null)
const indicatorButtonRefs = ref<Array<HTMLButtonElement | null>>([])
let autoplayTimer: ReturnType<typeof setInterval> | null = null

const isVertical = computed(() => props.orientation === 'vertical')
const items = computed<unknown[]>(() => props.value ?? [])

function parseBreakpoint(breakpoint: string): number {
  const numeric = Number.parseFloat(breakpoint)
  return Number.isFinite(numeric) ? numeric : Number.POSITIVE_INFINITY
}

function computeResponsiveIndex(width: number): number {
  const options = props.responsiveOptions
  if (!options || options.length === 0 || width <= 0) {
    return -1
  }
  let bestIdx = -1
  let bestWidth = Number.POSITIVE_INFINITY
  for (let i = 0; i < options.length; i++) {
    const bpWidth = parseBreakpoint(options[i]!.breakpoint)
    if (width <= bpWidth && bpWidth < bestWidth) {
      bestWidth = bpWidth
      bestIdx = i
    }
  }
  return bestIdx
}

const activeResponsiveOption = computed<SncCarouselResponsiveOption | null>(() => {
  const idx = activeResponsiveIndex.value
  return idx >= 0 ? (props.responsiveOptions?.[idx] ?? null) : null
})

const effectiveNumVisible = computed(() =>
  Math.max(1, activeResponsiveOption.value?.numVisible ?? props.numVisible)
)

const effectiveNumScroll = computed(() =>
  Math.max(1, activeResponsiveOption.value?.numScroll ?? props.numScroll)
)

const totalPages = computed(() => {
  const count = items.value.length
  if (count === 0) return 0
  if (count <= effectiveNumVisible.value) return 1
  return Math.ceil((count - effectiveNumVisible.value) / effectiveNumScroll.value) + 1
})

const isCircular = computed(() => props.circular && totalPages.value > 1)

const clampedPage = computed(() => {
  if (totalPages.value === 0) return 0
  return Math.min(Math.max(0, currentPage.value), totalPages.value - 1)
})

const isFirstPage = computed(() => clampedPage.value <= 0)
const isLastPage = computed(
  () => totalPages.value <= 1 || clampedPage.value >= totalPages.value - 1
)

const prevDisabled = computed(
  () => totalPages.value <= 1 || (!isCircular.value && isFirstPage.value)
)
const nextDisabled = computed(
  () => totalPages.value <= 1 || (!isCircular.value && isLastPage.value)
)

const offsetIndex = computed(() => {
  const count = items.value.length
  if (count <= effectiveNumVisible.value) return 0
  const maxOffset = Math.max(0, count - effectiveNumVisible.value)
  return Math.min(clampedPage.value * effectiveNumScroll.value, maxOffset)
})

const viewportStyle = computed<CSSProperties>(() =>
  isVertical.value ? { height: props.verticalViewPortHeight } : {}
)

const itemListStyle = computed<CSSProperties>(() => {
  const shiftPercent = (offsetIndex.value / effectiveNumVisible.value) * 100
  return {
    '--snc-carousel-items-visible': String(effectiveNumVisible.value),
    transform: isVertical.value
      ? `translate3d(0, -${shiftPercent}%, 0)`
      : `translate3d(-${shiftPercent}%, 0, 0)`
  } as CSSProperties
})

function isItemActive(index: number): boolean {
  return index >= offsetIndex.value && index < offsetIndex.value + effectiveNumVisible.value
}

function setPage(nextPage: number): void {
  if (totalPages.value === 0) {
    currentPage.value = 0
    return
  }
  const normalized = Math.min(Math.max(0, nextPage), totalPages.value - 1)
  if (normalized !== currentPage.value) {
    currentPage.value = normalized
    emit('update:page', normalized)
  }
}

function navBackward(): void {
  if (totalPages.value <= 1) return
  if (clampedPage.value > 0) {
    setPage(clampedPage.value - 1)
  } else if (isCircular.value) {
    setPage(totalPages.value - 1)
  }
  startAutoplay()
}

function navForward(allowWrap = false): void {
  if (totalPages.value <= 1) return
  if (clampedPage.value < totalPages.value - 1) {
    setPage(clampedPage.value + 1)
  } else if (isCircular.value || allowWrap) {
    setPage(0)
  }
  if (!allowWrap) {
    startAutoplay()
  }
}

function step(pageIndex: number): void {
  setPage(pageIndex)
  startAutoplay()
}

function focusIndicator(index: number): void {
  void nextTick(() => {
    indicatorButtonRefs.value[index]?.focus()
  })
}

function onIndicatorKeydown(event: KeyboardEvent, index: number): void {
  if (totalPages.value <= 1) return
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    const next = index + 1 < totalPages.value ? index + 1 : isCircular.value ? 0 : index
    step(next)
    focusIndicator(next)
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    const prev = index - 1 >= 0 ? index - 1 : isCircular.value ? totalPages.value - 1 : index
    step(prev)
    focusIndicator(prev)
  } else if (event.key === 'Home') {
    event.preventDefault()
    step(0)
    focusIndicator(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    const last = totalPages.value - 1
    step(last)
    focusIndicator(last)
  }
}

function onFocusOut(event: FocusEvent): void {
  const root = event.currentTarget as HTMLElement | null
  const related = event.relatedTarget as Node | null
  if (!root || !related || !root.contains(related)) {
    isPaused.value = false
  }
}

function onTouchStart(event: TouchEvent): void {
  const touch = event.changedTouches[0]
  if (!touch) return
  touchStartPos.value = { x: touch.clientX, y: touch.clientY }
}

function onTouchEnd(event: TouchEvent): void {
  const touch = event.changedTouches[0]
  const start = touchStartPos.value
  touchStartPos.value = null
  if (!touch || !start) return

  const diff = isVertical.value ? start.y - touch.clientY : start.x - touch.clientX
  if (Math.abs(diff) < 30) return

  if (diff > 0) {
    navForward()
  } else {
    navBackward()
  }
}

function onTouchCancel(): void {
  touchStartPos.value = null
}

function stopAutoplay(): void {
  if (autoplayTimer !== null) {
    clearInterval(autoplayTimer)
    autoplayTimer = null
  }
}

function startAutoplay(): void {
  stopAutoplay()
  if (props.autoplayInterval > 0 && totalPages.value > 1 && !isPaused.value) {
    autoplayTimer = setInterval(() => {
      navForward(true)
    }, props.autoplayInterval)
  }
}

function onResize(): void {
  if (typeof window === 'undefined') return
  const nextIdx = computeResponsiveIndex(window.innerWidth)
  if (nextIdx !== activeResponsiveIndex.value) {
    activeResponsiveIndex.value = nextIdx
  }
}

function getIndicatorLabel(index: number): string {
  return locale.value.aria.pageLabel.replace('{page}', String(index + 1))
}

function getSlideLabel(index: number): string {
  return `${index + 1} / ${items.value.length}`
}

watch(
  () => props.page,
  (next) => {
    currentPage.value = next
  }
)

watch(totalPages, (pages) => {
  indicatorButtonRefs.value.length = pages
  if (pages > 0 && currentPage.value >= pages) {
    setPage(pages - 1)
  } else if (pages === 0 && currentPage.value !== 0) {
    currentPage.value = 0
  }
  startAutoplay()
})

watch(
  () => [props.autoplayInterval, isPaused.value],
  () => {
    startAutoplay()
  }
)

watch(
  () => props.responsiveOptions,
  () => {
    if (typeof window !== 'undefined') {
      activeResponsiveIndex.value = computeResponsiveIndex(window.innerWidth)
    }
  },
  { deep: true }
)

onMounted(() => {
  if (typeof window !== 'undefined') {
    activeResponsiveIndex.value = computeResponsiveIndex(window.innerWidth)
    window.addEventListener('resize', onResize, { passive: true })
  }
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', onResize)
  }
})

defineExpose({
  navBackward,
  navForward,
  step
})

const { pt } = usePassThrough<SncCarouselPassThroughSections, SncCarouselProps>('carousel', {
  props,
  pt: () => props.pt,
  state: () => ({
    page: clampedPage.value,
    totalPages: totalPages.value,
    numVisible: effectiveNumVisible.value,
    numScroll: effectiveNumScroll.value
  })
})
</script>

<template>
  <div
    role="region"
    aria-roledescription="carousel"
    v-bind="
      pt('root', {
        class: ['snc-carousel', isVertical ? 'snc-carousel-vertical' : 'snc-carousel-horizontal']
      })
    "
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
    @focusin="isPaused = true"
    @focusout="onFocusOut"
  >
    <div v-if="$slots.header" v-bind="pt('header', { class: 'snc-carousel-header' })">
      <slot name="header" />
    </div>

    <div
      v-if="items.length > 0"
      v-bind="
        pt('contentContainer', {
          class: ['snc-carousel-content-container', contentClass]
        })
      "
    >
      <div
        v-bind="
          pt('content', {
            class: ['snc-carousel-content', containerClass]
          })
        "
      >
        <button
          v-if="showNavigators"
          type="button"
          :disabled="prevDisabled"
          :aria-label="locale.aria.prevPageLabel"
          v-bind="
            pt('prevButton', {
              class: 'snc-carousel-prev-button',
              ...prevButtonProps
            })
          "
          @click="navBackward()"
        >
          <slot name="previcon">
            <SncIconChevronUp v-if="isVertical" />
            <SncIconChevronLeft v-else />
          </slot>
        </button>

        <div
          v-bind="
            pt('viewport', {
              class: 'snc-carousel-viewport',
              style: viewportStyle
            })
          "
          @touchstart.passive="onTouchStart"
          @touchend.passive="onTouchEnd"
          @touchcancel.passive="onTouchCancel"
        >
          <div
            v-bind="
              pt('itemList', {
                class: 'snc-carousel-item-list',
                style: itemListStyle
              })
            "
          >
            <div
              v-for="(item, index) in items"
              :key="index"
              role="group"
              aria-roledescription="slide"
              :aria-label="getSlideLabel(index)"
              :aria-hidden="!isItemActive(index)"
              v-bind="
                pt(
                  'item',
                  {
                    class: [
                      'snc-carousel-item',
                      { 'snc-carousel-item-active': isItemActive(index) }
                    ]
                  },
                  { index, active: isItemActive(index) }
                )
              "
            >
              <slot name="item" :data="item" :index="index" />
            </div>
          </div>
        </div>

        <button
          v-if="showNavigators"
          type="button"
          :disabled="nextDisabled"
          :aria-label="locale.aria.nextPageLabel"
          v-bind="
            pt('nextButton', {
              class: 'snc-carousel-next-button',
              ...nextButtonProps
            })
          "
          @click="navForward()"
        >
          <slot name="nexticon">
            <SncIconChevronDown v-if="isVertical" />
            <SncIconChevronRight v-else />
          </slot>
        </button>
      </div>

      <ul
        v-if="showIndicators && totalPages > 1"
        v-bind="
          pt('indicatorList', {
            class: ['snc-carousel-indicator-list', indicatorsContentClass]
          })
        "
      >
        <li
          v-for="pageIdx in totalPages"
          :key="pageIdx - 1"
          :data-p-active="clampedPage === pageIdx - 1"
          v-bind="
            pt(
              'indicator',
              {
                class: [
                  'snc-carousel-indicator',
                  { 'snc-carousel-indicator-active': clampedPage === pageIdx - 1 }
                ]
              },
              { index: pageIdx - 1, active: clampedPage === pageIdx - 1 }
            )
          "
        >
          <button
            :ref="
              (el) => {
                indicatorButtonRefs[pageIdx - 1] = el as HTMLButtonElement | null
              }
            "
            type="button"
            :aria-label="getIndicatorLabel(pageIdx - 1)"
            :aria-current="clampedPage === pageIdx - 1 ? 'page' : undefined"
            v-bind="
              pt(
                'indicatorButton',
                { class: 'snc-carousel-indicator-button' },
                { index: pageIdx - 1, active: clampedPage === pageIdx - 1 }
              )
            "
            @click="step(pageIdx - 1)"
            @keydown="onIndicatorKeydown($event, pageIdx - 1)"
          />
        </li>
      </ul>
    </div>

    <div v-else v-bind="pt('empty', { class: 'snc-carousel-empty' })">
      <slot name="empty">{{ locale.emptyMessage }}</slot>
    </div>

    <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-carousel-footer' })">
      <slot name="footer" />
    </div>
  </div>
</template>
