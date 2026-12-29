<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useClickOutside } from '../../composables/useClickOutside'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIcon } from '../../icons'
import {
  SNC_CONFIRM_BUS_SYMBOL,
  sncConfirmEventBus,
  type SncConfirmEventBus,
  type SncConfirmOptions
} from '../../services/confirm'
import SncButton from '../button/SncButton.vue'
import type { SncConfirmPopupPassThroughSections, SncConfirmPopupProps } from './types'

defineOptions({
  name: 'SncConfirmPopup'
})

const props = withDefaults(defineProps<SncConfirmPopupProps>(), {
  appendTo: 'body'
})

const visible = ref(false)
const confirmation = shallowRef<SncConfirmOptions | null>(null)
const targetEl = ref<HTMLElement | null>(null)
const popupRef = ref<HTMLElement | null>(null)
const arrowRef = ref<HTMLElement | null>(null)
const locale = useSncLocale()
const { zIndex, allocate, release } = useZIndex('overlay')

const isTeleportDisabled = computed(() => props.appendTo === 'self')

const { pt } = usePassThrough<SncConfirmPopupPassThroughSections, SncConfirmPopupProps>(
  'confirmpopup',
  {
    props,
    pt: () => props.pt
  }
)

const { placement, floatingStyles, arrowStyles } = useOverlayPosition(targetEl, popupRef, {
  placement: 'bottom-start',
  offset: 10,
  arrowRef,
  arrowPadding: 12,
  enabled: visible
})

const acceptLabel = computed(
  () =>
    confirmation.value?.acceptLabel ?? confirmation.value?.acceptProps?.label ?? locale.value.accept
)

const rejectLabel = computed(
  () =>
    confirmation.value?.rejectLabel ?? confirmation.value?.rejectProps?.label ?? locale.value.reject
)

function hide(invokeOnHide = true): void {
  if (!visible.value) return
  const current = confirmation.value
  visible.value = false
  targetEl.value = null
  release()
  if (invokeOnHide) {
    current?.onHide?.()
  }
}

function accept(): void {
  const current = confirmation.value
  hide(false)
  current?.accept?.()
  current?.onHide?.()
}

function reject(): void {
  const current = confirmation.value
  hide(false)
  current?.reject?.()
  current?.onHide?.()
}

function onConfirm(options?: SncConfirmOptions): void {
  if (!options?.target) return
  if (props.group !== options.group) return

  const resolvedTarget = options.target instanceof HTMLElement ? options.target : null
  if (!resolvedTarget) return

  if (visible.value && targetEl.value === resolvedTarget) {
    hide()
    return
  }

  confirmation.value = options
  targetEl.value = resolvedTarget
  allocate()
  visible.value = true
}

function onClose(): void {
  hide()
}

useEscapeStack(
  () => visible.value && (confirmation.value?.closeOnEscape ?? true),
  (event) => {
    event.preventDefault()
    hide()
  }
)

useClickOutside(popupRef, () => hide(), {
  enabled: visible,
  ignore: [targetEl]
})

const appConfirmBus = inject(SNC_CONFIRM_BUS_SYMBOL, null)
const subscribedBuses: SncConfirmEventBus[] = appConfirmBus
  ? [appConfirmBus, sncConfirmEventBus]
  : [sncConfirmEventBus]

onMounted(() => {
  for (const bus of subscribedBuses) {
    bus.on('confirm', onConfirm)
    bus.on('close', onClose)
  }
})

onBeforeUnmount(() => {
  for (const bus of subscribedBuses) {
    bus.off('confirm', onConfirm)
    bus.off('close', onClose)
  }
})
</script>

<template>
  <Teleport :to="isTeleportDisabled ? 'body' : appendTo" :disabled="isTeleportDisabled">
    <Transition name="snc-popover">
      <div
        v-if="visible"
        ref="popupRef"
        role="alertdialog"
        aria-modal="false"
        :data-placement="placement"
        v-bind="
          pt('root', {
            class: 'snc-confirmpopup',
            style: { ...floatingStyles, zIndex }
          })
        "
      >
        <div
          ref="arrowRef"
          v-bind="pt('arrow', { class: 'snc-confirmpopup-arrow', style: arrowStyles })"
        />

        <slot
          name="container"
          :message="confirmation"
          :accept-callback="accept"
          :reject-callback="reject"
        >
          <div v-bind="pt('content', { class: 'snc-confirmpopup-content' })">
            <slot name="message" :message="confirmation">
              <span
                v-if="confirmation?.icon || $slots.icon"
                v-bind="pt('icon', { class: 'snc-confirmpopup-icon' })"
              >
                <slot name="icon">
                  <SncIcon v-if="confirmation?.icon" :icon="confirmation.icon" :size="20" />
                </slot>
              </span>
              <span
                v-if="confirmation?.message"
                v-bind="pt('message', { class: 'snc-confirmpopup-message' })"
              >
                {{ confirmation.message }}
              </span>
            </slot>
          </div>

          <div v-bind="pt('footer', { class: 'snc-confirmpopup-footer' })">
            <SncButton
              size="small"
              severity="secondary"
              outlined
              v-bind="mergePassThroughAttrs(confirmation?.rejectProps, pt('rejectButton'))"
              :label="rejectLabel"
              @click="reject"
            />
            <SncButton
              size="small"
              v-bind="mergePassThroughAttrs(confirmation?.acceptProps, pt('acceptButton'))"
              :label="acceptLabel"
              @click="accept"
            />
          </div>
        </slot>
      </div>
    </Transition>
  </Teleport>
</template>
