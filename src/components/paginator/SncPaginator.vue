<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconChevronLeft,
  SncIconChevronRight,
  SncIconChevronsLeft,
  SncIconChevronsRight
} from '../../icons'
import SncSelect from '../select/SncSelect.vue'
import type {
  SncPaginatorPageState,
  SncPaginatorPassThroughSections,
  SncPaginatorProps
} from './types'

defineOptions({
  name: 'SncPaginator'
})

const props = withDefaults(defineProps<SncPaginatorProps>(), {
  totalRecords: 0,
  rows: 10,
  first: 0,
  pageLinkSize: 5,
  template: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
  alwaysShow: true
})

const emit = defineEmits<{
  'update:first': [first: number]
  'update:rows': [rows: number]
  page: [state: SncPaginatorPageState]
}>()

const locale = useSncLocale()

const internalFirst = ref(props.first)
const internalRows = ref(props.rows)

watch(
  () => props.first,
  (next) => {
    internalFirst.value = next
  }
)

watch(
  () => props.rows,
  (next) => {
    internalRows.value = next
  }
)

const safeRows = computed(() => Math.max(1, internalRows.value || 1))
const pageCount = computed(() => Math.max(1, Math.ceil(props.totalRecords / safeRows.value)))

const currentPage = computed(() => {
  if (props.totalRecords === 0) return 0
  return Math.min(
    pageCount.value - 1,
    Math.max(0, Math.floor(internalFirst.value / safeRows.value))
  )
})

const isEmpty = computed(() => props.totalRecords === 0)
const isFirstPage = computed(() => currentPage.value === 0 || isEmpty.value)
const isLastPage = computed(() => currentPage.value >= pageCount.value - 1 || isEmpty.value)

const shouldRender = computed(() => props.alwaysShow || pageCount.value > 1)

const pageLinks = computed<number[]>(() => {
  const total = pageCount.value
  const visibleCount = Math.min(props.pageLinkSize, total)
  let start = Math.max(0, Math.ceil(currentPage.value - visibleCount / 2))
  const end = Math.min(total - 1, start + visibleCount - 1)
  const delta = visibleCount - (end - start + 1)
  start = Math.max(0, start - delta)

  const links: number[] = []
  for (let i = start; i <= end; i++) {
    links.push(i)
  }
  return links
})

const templateItems = computed(() =>
  props.template
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
)

const currentPageReport = computed(() => {
  const effectiveFirst = props.totalRecords > 0 ? currentPage.value * safeRows.value : 0
  const firstRecord = props.totalRecords > 0 ? effectiveFirst + 1 : 0
  const lastRecord =
    props.totalRecords > 0 ? Math.min(props.totalRecords, effectiveFirst + safeRows.value) : 0
  const template =
    props.currentPageReportTemplate ??
    locale.value.currentPageReportTemplate ??
    '({currentPage} из {totalPages})'
  return template
    .replace('{currentPage}', String(props.totalRecords > 0 ? currentPage.value + 1 : 0))
    .replace('{totalPages}', String(props.totalRecords > 0 ? pageCount.value : 0))
    .replace('{rows}', String(safeRows.value))
    .replace('{first}', String(firstRecord))
    .replace('{last}', String(lastRecord))
    .replace('{totalRecords}', String(props.totalRecords))
})

const rowsOptions = computed(() =>
  (props.rowsPerPageOptions ?? []).map((n) => ({ label: String(n), value: n }))
)

function changePage(nextPage: number, nextRows = safeRows.value): void {
  const nextPageCount = Math.max(1, Math.ceil(props.totalRecords / nextRows))
  const clampedPage = Math.min(Math.max(0, nextPage), nextPageCount - 1)
  const nextFirst = clampedPage * nextRows

  internalRows.value = nextRows
  internalFirst.value = nextFirst

  emit('update:first', nextFirst)
  emit('update:rows', nextRows)
  emit('page', {
    page: clampedPage,
    first: nextFirst,
    rows: nextRows,
    pageCount: nextPageCount
  })
}

function changePageToFirst(): void {
  if (!isFirstPage.value) changePage(0)
}

function changePageToPrev(): void {
  if (!isFirstPage.value) changePage(currentPage.value - 1)
}

function changePageToNext(): void {
  if (!isLastPage.value) changePage(currentPage.value + 1)
}

function changePageToLast(): void {
  if (!isLastPage.value) changePage(pageCount.value - 1)
}

function onRowsChange(val: unknown): void {
  const nextRows = Number(val)
  if (!Number.isFinite(nextRows) || nextRows <= 0) return
  changePage(0, nextRows)
}

function onJumpInput(event: Event): void {
  const raw = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(raw)) return
  const targetPage = Math.min(pageCount.value, Math.max(1, Math.trunc(raw))) - 1
  if (targetPage !== currentPage.value) {
    changePage(targetPage)
  }
}

const pageState = computed<SncPaginatorPageState>(() => ({
  page: currentPage.value,
  first: internalFirst.value,
  rows: safeRows.value,
  pageCount: pageCount.value
}))

const { pt } = usePassThrough<SncPaginatorPassThroughSections, SncPaginatorProps>('paginator', {
  props,
  pt: () => props.pt,
  state: () => pageState.value as unknown as Record<string, unknown>
})
</script>

<template>
  <nav
    v-if="shouldRender"
    :aria-label="locale.aria.navigation"
    v-bind="pt('root', { class: 'snc-paginator' })"
  >
    <slot
      name="container"
      :first="internalFirst"
      :rows="safeRows"
      :page="currentPage"
      :page-count="pageCount"
      :total-records="totalRecords"
      :first-page-callback="changePageToFirst"
      :prev-page-callback="changePageToPrev"
      :next-page-callback="changePageToNext"
      :last-page-callback="changePageToLast"
      :row-change-callback="(val: number) => changePage(0, val)"
    >
      <div v-if="$slots.start" v-bind="pt('start', { class: 'snc-paginator-content-start' })">
        <slot name="start" :state="pageState" />
      </div>

      <div v-bind="pt('content', { class: 'snc-paginator-content' })">
        <template v-for="token in templateItems" :key="token">
          <button
            v-if="token === 'FirstPageLink'"
            type="button"
            :disabled="isFirstPage"
            :aria-label="locale.aria.firstPageLabel"
            v-bind="pt('first', { class: 'snc-paginator-first snc-paginator-nav-button' })"
            @click="changePageToFirst"
          >
            <SncIcon :icon="SncIconChevronsLeft" />
          </button>

          <button
            v-else-if="token === 'PrevPageLink'"
            type="button"
            :disabled="isFirstPage"
            :aria-label="locale.aria.prevPageLabel"
            v-bind="pt('prev', { class: 'snc-paginator-prev snc-paginator-nav-button' })"
            @click="changePageToPrev"
          >
            <SncIcon :icon="SncIconChevronLeft" />
          </button>

          <span
            v-else-if="token === 'PageLinks'"
            v-bind="pt('pages', { class: 'snc-paginator-pages' })"
          >
            <button
              v-for="pageIdx in pageLinks"
              :key="pageIdx"
              type="button"
              :aria-label="locale.aria.pageLabel.replace('{page}', String(pageIdx + 1))"
              :aria-current="pageIdx === currentPage ? 'page' : undefined"
              v-bind="
                pt(
                  'page',
                  {
                    class: [
                      'snc-paginator-page',
                      { 'snc-paginator-page-selected': pageIdx === currentPage }
                    ]
                  },
                  { page: pageIdx }
                )
              "
              @click="changePage(pageIdx)"
            >
              {{ pageIdx + 1 }}
            </button>
          </span>

          <button
            v-else-if="token === 'NextPageLink'"
            type="button"
            :disabled="isLastPage"
            :aria-label="locale.aria.nextPageLabel"
            v-bind="pt('next', { class: 'snc-paginator-next snc-paginator-nav-button' })"
            @click="changePageToNext"
          >
            <SncIcon :icon="SncIconChevronRight" />
          </button>

          <button
            v-else-if="token === 'LastPageLink'"
            type="button"
            :disabled="isLastPage"
            :aria-label="locale.aria.lastPageLabel"
            v-bind="pt('last', { class: 'snc-paginator-last snc-paginator-nav-button' })"
            @click="changePageToLast"
          >
            <SncIcon :icon="SncIconChevronsRight" />
          </button>

          <span
            v-else-if="token === 'CurrentPageReport'"
            v-bind="pt('current', { class: 'snc-paginator-current' })"
          >
            {{ currentPageReport }}
          </span>

          <SncSelect
            v-else-if="token === 'RowsPerPageDropdown' && rowsOptions.length > 0"
            :model-value="safeRows"
            :options="rowsOptions"
            option-label="label"
            option-value="value"
            :aria-label="locale.aria.rowsPerPageLabel"
            size="small"
            class="snc-paginator-rpp-dropdown"
            v-bind="pt('rowsPerPageDropdown')"
            @update:model-value="onRowsChange"
          />

          <input
            v-else-if="token === 'JumpToPageInput'"
            type="number"
            :min="1"
            :max="pageCount"
            :value="currentPage + 1"
            :disabled="isEmpty"
            :aria-label="locale.aria.jumpToPageInputLabel"
            v-bind="pt('jumpToPageInput', { class: 'snc-inputtext snc-paginator-jtp-input' })"
            @change="onJumpInput"
          />
        </template>
      </div>

      <div v-if="$slots.end" v-bind="pt('end', { class: 'snc-paginator-content-end' })">
        <slot name="end" :state="pageState" />
      </div>
    </slot>
  </nav>
</template>
