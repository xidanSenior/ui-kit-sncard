<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon } from '../../icons'
import {
  SNC_CONFIRM_BUS_SYMBOL,
  sncConfirmEventBus,
  type SncConfirmEventBus,
  type SncConfirmOptions
} from '../../services/confirm'
import SncButton from '../button/SncButton.vue'
import SncDialog from '../dialog/SncDialog.vue'
import type { SncConfirmDialogPassThroughSections, SncConfirmDialogProps } from './types'

defineOptions({
  name: 'SncConfirmDialog'
})

const props = withDefaults(defineProps<SncConfirmDialogProps>(), {
  draggable: true,
  appendTo: 'body'
})

const visible = ref(false)
const confirmation = shallowRef<SncConfirmOptions | null>(null)
const locale = useSncLocale()

const { pt } = usePassThrough<SncConfirmDialogPassThroughSections, SncConfirmDialogProps>(
  'confirmdialog',
  {
    props,
    pt: () => props.pt
  }
)

const acceptLabel = computed(
  () =>
    confirmation.value?.acceptLabel ?? confirmation.value?.acceptProps?.label ?? locale.value.accept
)

const rejectLabel = computed(
  () =>
    confirmation.value?.rejectLabel ?? confirmation.value?.rejectProps?.label ?? locale.value.reject
)

function closeDialog(): void {
  if (!visible.value) return
  const current = confirmation.value
  visible.value = false
  current?.onHide?.()
}

function accept(): void {
  const current = confirmation.value
  visible.value = false
  current?.accept?.()
  current?.onHide?.()
}

function reject(): void {
  const current = confirmation.value
  visible.value = false
  current?.reject?.()
  current?.onHide?.()
}

function onConfirm(options?: SncConfirmOptions): void {
  if (!options) return
  if (options.target) return
  if (props.group !== options.group) return

  confirmation.value = options
  visible.value = true
}

function onClose(): void {
  closeDialog()
}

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
  <SncDialog
    :visible="visible"
    modal
    :header="confirmation?.header"
    :draggable="draggable"
    :close-on-escape="confirmation?.closeOnEscape ?? true"
    :block-scroll="confirmation?.blockScroll ?? false"
    :append-to="appendTo"
    class="snc-confirmdialog"
    v-bind="pt('root')"
    @update:visible="(val) => (!val ? closeDialog() : undefined)"
  >
    <template v-if="$slots.container" #container>
      <slot
        name="container"
        :message="confirmation"
        :accept-callback="accept"
        :reject-callback="reject"
      />
    </template>

    <template v-if="!$slots.container" #default>
      <slot name="message" :message="confirmation">
        <div class="snc-confirmdialog-body">
          <span
            v-if="confirmation?.icon || $slots.icon"
            v-bind="pt('icon', { class: 'snc-confirmdialog-icon' })"
          >
            <slot name="icon">
              <SncIcon v-if="confirmation?.icon" :icon="confirmation.icon" :size="28" />
            </slot>
          </span>
          <span
            v-if="confirmation?.message"
            v-bind="pt('message', { class: 'snc-confirmdialog-message' })"
          >
            {{ confirmation.message }}
          </span>
        </div>
      </slot>
    </template>

    <template v-if="!$slots.container" #footer>
      <SncButton
        severity="secondary"
        outlined
        v-bind="mergePassThroughAttrs(confirmation?.rejectProps, pt('rejectButton'))"
        :label="rejectLabel"
        @click="reject"
      />
      <SncButton
        v-bind="mergePassThroughAttrs(confirmation?.acceptProps, pt('acceptButton'))"
        :label="acceptLabel"
        @click="accept"
      />
    </template>
  </SncDialog>
</template>
