<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import type { SncPassThroughObject } from '../../types'
import type { SncPopoverPassThroughSections, SncPopoverProps } from './types'

defineOptions({
  name: 'SncPopover',
  inheritAttrs: false
})

const props = withDefaults(defineProps<SncPopoverProps>(), {
  dismissable: true,
  closeOnEscape: true,
  placement: 'bottom-start',
  appendTo: 'body'
})

const emit = defineEmits<{
  show: []
  hide: []
}>()

const attrs = useAttrs()
const visible = ref(false)
const targetEl = ref<HTMLElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)
const { zIndex, allocate, release } = useZIndex('overlay')

const isTeleportDisabled = computed(() => props.appendTo === 'self')

const { pt } = usePassThrough<SncPopoverPassThroughSections, SncPopoverProps>('popover', {
  props,
  pt: () => props.pt
})

const {
  placement: currentPlacement,
  floatingStyles,
  arrowStyles,
  update
} = useOverlayPosition(targetEl, popoverRef, {
  placement: () => props.placement,
  offset: 10,
  arrowRef,
  arrowPadding: 12,
  enabled: visible
})

function resolveTarget(
  event?: Event,
  target?: HTMLElement | EventTarget | null
): HTMLElement | null {
  const candidate = target ?? event?.currentTarget ?? event?.target ?? null
  return candidate instanceof HTMLElement ? candidate : null
}

/** Открывает поповер рядом с указанным элементом или источником события. */
function show(event?: Event, target?: HTMLElement | EventTarget | null): void {
  const resolved = resolveTarget(event, target)
  if (!resolved) return

  targetEl.value = resolved
  if (!visible.value) {
    allocate()
    visible.value = true
    emit('show')
  } else {
    void update()
  }
}

/** Закрывает поповер. */
function hide(): void {
  if (!visible.value) return
  visible.value = false
  targetEl.value = null
  release()
  emit('hide')
}

/** Переключает видимость поповера относительно триггера. */
function toggle(event?: Event, target?: HTMLElement | EventTarget | null): void {
  const resolved = resolveTarget(event, target)
  if (visible.value && (!resolved || resolved === targetEl.value)) {
    hide()
  } else {
    show(event, resolved)
  }
}

useEscapeStack(
  () => visible.value && props.closeOnEscape,
  (event) => {
    event.preventDefault()
    hide()
  }
)

useClickOutside(popoverRef, () => hide(), {
  enabled: () => visible.value && props.dismissable,
  ignore: [targetEl]
})

defineExpose({
  toggle,
  show,
  hide
})
</script>

<template>
  <Teleport :to="isTeleportDisabled ? 'body' : appendTo" :disabled="isTeleportDisabled">
    <Transition name="snc-popover">
      <div
        v-if="visible"
        ref="popoverRef"
        role="dialog"
        :data-placement="currentPlacement"
        v-bind="
          pt(
            'root',
            mergePassThroughAttrs(
              { class: 'snc-popover', style: { ...floatingStyles, zIndex } },
              attrs as SncPassThroughObject
            )
          )
        "
      >
        <div
          ref="arrowRef"
          v-bind="pt('arrow', { class: 'snc-popover-arrow', style: arrowStyles })"
        />
        <div v-bind="pt('content', { class: 'snc-popover-content' })">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
