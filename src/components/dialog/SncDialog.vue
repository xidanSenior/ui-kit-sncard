<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, watch, type CSSProperties } from 'vue'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useFocusTrap } from '../../composables/useFocusTrap'
import { useId } from '../../composables/useId'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useScrollLock } from '../../composables/useScrollLock'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIconClose, SncIconMaximize, SncIconMinimize } from '../../icons'
import type { SncPassThroughObject } from '../../types'
import type { SncDialogPassThroughSections, SncDialogProps } from './types'

defineOptions({
  name: 'SncDialog',
  inheritAttrs: false
})

const props = withDefaults(defineProps<SncDialogProps>(), {
  visible: false,
  modal: false,
  closable: true,
  dismissableMask: false,
  closeOnEscape: true,
  draggable: true,
  maximizable: false,
  position: 'center',
  blockScroll: false,
  appendTo: 'body'
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  show: []
  hide: []
  'after-hide': []
  maximize: [event: Event]
  unmaximize: [event: Event]
}>()

const attrs = useAttrs()
const locale = useSncLocale()
const dialogRef = ref<HTMLElement | null>(null)
const maximized = ref(false)
const dragOffset = ref({ x: 0, y: 0 })

let isDragging = false
let dragStartX = 0
let dragStartY = 0
let baseOffsetX = 0
let baseOffsetY = 0

const dialogId = useId(undefined, 'snc-dialog')
const titleId = `${dialogId}-title`
const { zIndex, allocate, release } = useZIndex('modal')

const isTeleportDisabled = computed(() => props.appendTo === 'self')

const { pt } = usePassThrough<SncDialogPassThroughSections, SncDialogProps, { maximized: boolean }>(
  'dialog',
  {
    props,
    pt: () => props.pt,
    state: () => ({ maximized: maximized.value })
  }
)

function close(): void {
  if (!props.visible) return
  emit('update:visible', false)
  emit('hide')
}

function toggleMaximize(event: Event): void {
  maximized.value = !maximized.value
  if (maximized.value) {
    dragOffset.value = { x: 0, y: 0 }
    emit('maximize', event)
  } else {
    emit('unmaximize', event)
  }
}

function onMaskClick(event: MouseEvent): void {
  if (props.dismissableMask && event.target === event.currentTarget) {
    close()
  }
}

function onDragMove(event: MouseEvent): void {
  if (!isDragging) return
  let nextX = baseOffsetX + (event.clientX - dragStartX)
  let nextY = baseOffsetY + (event.clientY - dragStartY)
  if (typeof window !== 'undefined' && dialogRef.value) {
    const rect = dialogRef.value.getBoundingClientRect()
    const currentX = dragOffset.value.x
    const currentY = dragOffset.value.y
    const originLeft = rect.left - currentX
    const originTop = rect.top - currentY
    const minVisible = 40
    nextX = Math.min(
      Math.max(nextX, -originLeft - rect.width + minVisible),
      window.innerWidth - originLeft - minVisible
    )
    nextY = Math.min(
      Math.max(nextY, -originTop),
      window.innerHeight - originTop - minVisible
    )
  }
  dragOffset.value = { x: nextX, y: nextY }
}

function stopDrag(): void {
  if (!isDragging) return
  isDragging = false
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', stopDrag)
}

function onHeaderMouseDown(event: MouseEvent): void {
  if (event.button !== 0 || !props.draggable || maximized.value) return
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input, select, textarea')) return

  event.preventDefault()
  isDragging = true
  dragStartX = event.clientX
  dragStartY = event.clientY
  baseOffsetX = dragOffset.value.x
  baseOffsetY = dragOffset.value.y

  document.addEventListener('mousemove', onDragMove)
  document.addEventListener('mouseup', stopDrag)
}

watch(
  () => props.visible,
  (next) => {
    if (next) {
      allocate()
      dragOffset.value = { x: 0, y: 0 }
      emit('show')
    } else {
      stopDrag()
      maximized.value = false
      release()
    }
  },
  { immediate: true }
)

useEscapeStack(
  () => props.visible && props.closeOnEscape,
  (event) => {
    event.preventDefault()
    close()
  }
)

useFocusTrap(dialogRef, () => props.visible && props.modal)
useScrollLock(() => props.visible && props.blockScroll)

onBeforeUnmount(stopDrag)

const maskClasses = computed(() => [
  'snc-dialog-mask',
  `snc-dialog-mask-${props.position}`,
  {
    'snc-overlay-mask': props.modal
  }
])

const dialogClasses = computed(() => [
  'snc-dialog',
  {
    'snc-dialog-draggable': props.draggable && !maximized.value,
    'snc-dialog-maximized': maximized.value
  }
])

const dragStyle = computed<CSSProperties>(() =>
  dragOffset.value.x !== 0 || dragOffset.value.y !== 0
    ? { transform: `translate3d(${dragOffset.value.x}px, ${dragOffset.value.y}px, 0)` }
    : {}
)
</script>

<template>
  <Teleport :to="isTeleportDisabled ? 'body' : appendTo" :disabled="isTeleportDisabled">
    <Transition name="snc-mask" @after-leave="emit('after-hide')">
      <div
        v-if="visible"
        v-bind="pt('mask', { class: maskClasses, style: { zIndex } })"
        @mousedown.self="onMaskClick"
      >
        <Transition name="snc-dialog" appear>
          <div
            ref="dialogRef"
            role="dialog"
            :aria-modal="modal ? 'true' : undefined"
            :aria-labelledby="header && !$slots.header ? titleId : undefined"
            tabindex="-1"
            v-bind="
              pt(
                'root',
                mergePassThroughAttrs(
                  { class: dialogClasses, style: dragStyle },
                  attrs as SncPassThroughObject
                )
              )
            "
          >
            <slot name="container" :close-callback="close" :maximize-callback="toggleMaximize">
              <div
                v-if="header || $slots.header || closable || maximizable"
                v-bind="pt('header', { class: 'snc-dialog-header' })"
                @mousedown="onHeaderMouseDown"
              >
                <slot name="header">
                  <span
                    v-if="header"
                    :id="titleId"
                    v-bind="pt('title', { class: 'snc-dialog-title' })"
                  >
                    {{ header }}
                  </span>
                </slot>

                <div
                  v-if="maximizable || closable"
                  v-bind="pt('headerActions', { class: 'snc-dialog-header-actions' })"
                >
                  <button
                    v-if="maximizable"
                    type="button"
                    :aria-label="maximized ? locale.aria.collapseRow : locale.aria.expandRow"
                    v-bind="pt('maximizeButton', { class: 'snc-dialog-header-button' })"
                    @click="toggleMaximize"
                  >
                    <slot name="maximizeicon" :maximized="maximized">
                      <SncIconMinimize v-if="maximized" :size="16" />
                      <SncIconMaximize v-else :size="16" />
                    </slot>
                  </button>

                  <button
                    v-if="closable"
                    type="button"
                    :aria-label="locale.aria.close"
                    v-bind="pt('closeButton', { class: 'snc-dialog-header-button' })"
                    @click="close"
                  >
                    <slot name="closeicon">
                      <SncIconClose :size="16" />
                    </slot>
                  </button>
                </div>
              </div>

              <div v-bind="pt('content', { class: 'snc-dialog-content' })">
                <slot />
              </div>

              <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-dialog-footer' })">
                <slot name="footer" />
              </div>
            </slot>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
