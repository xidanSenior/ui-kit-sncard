<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import {
  SncIcon,
  SncIconAlertCircle,
  SncIconAlertTriangle,
  SncIconCheckCircle,
  SncIconClose,
  SncIconInfo
} from '../../icons'
import {
  SNC_TOAST_BUS_SYMBOL,
  sncToastEventBus,
  type SncToastEventBus,
  type SncToastMessageOptions
} from '../../services/toast'
import type { SncSeverity } from '../../types'
import type { SncToastCloseEvent, SncToastPassThroughSections, SncToastProps } from './types'

defineOptions({
  name: 'SncToast'
})

const props = withDefaults(defineProps<SncToastProps>(), {
  position: 'top-right',
  autoZIndex: true,
  baseZIndex: 0,
  appendTo: 'body'
})

const emit = defineEmits<{
  close: [event: SncToastCloseEvent]
  'life-end': [event: SncToastCloseEvent]
}>()

interface InternalToastMessage extends SncToastMessageOptions {
  id: number
}

let messageIdx = 1
const messages = ref<InternalToastMessage[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
const locale = useSncLocale()
const { zIndex, allocate, release } = useZIndex('overlay')

const { pt } = usePassThrough<SncToastPassThroughSections, SncToastProps>('toast', {
  props,
  pt: () => props.pt
})

const containerZIndex = computed(() =>
  props.autoZIndex ? Math.max(zIndex.value, props.baseZIndex || 0) : props.baseZIndex || undefined
)

const isTeleportDisabled = computed(() => props.appendTo === 'self')

function resolveIcon(severity?: SncSeverity): Component | undefined {
  switch (severity) {
    case 'success':
      return SncIconCheckCircle
    case 'warn':
      return SncIconAlertTriangle
    case 'danger':
      return SncIconAlertCircle
    case 'info':
    case undefined:
      return SncIconInfo
    default:
      return undefined
  }
}

function clearMessageTimer(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    clearTimeout(timer)
    timers.delete(id)
  }
}

function removeMessageById(id: number, reason: 'close' | 'life-end' | 'silent' = 'silent'): void {
  clearMessageTimer(id)
  const index = messages.value.findIndex((item) => item.id === id)
  if (index === -1) return

  const [removed] = messages.value.splice(index, 1)
  if (messages.value.length === 0) {
    release()
  }

  if (removed) {
    if (reason === 'close') emit('close', { message: removed })
    else if (reason === 'life-end') emit('life-end', { message: removed })
  }
}

function onAdd(payload?: unknown): void {
  const msg = payload as SncToastMessageOptions | undefined
  if (!msg) return
  if (props.group !== msg.group) return

  if (messages.value.length === 0 && props.autoZIndex) {
    allocate()
  }

  const id = msg.id ?? messageIdx++
  clearMessageTimer(id)
  const existingIdx = messages.value.findIndex((m) => m.id === id)
  if (existingIdx !== -1) {
    messages.value.splice(existingIdx, 1)
  }
  const item: InternalToastMessage = {
    severity: 'info',
    closable: true,
    ...msg,
    id
  }

  messages.value.push(item)

  if (item.life && item.life > 0) {
    const timer = setTimeout(() => {
      removeMessageById(id, 'life-end')
    }, item.life)
    timers.set(id, timer)
  }
}

function onRemove(payload?: unknown): void {
  const target = payload as SncToastMessageOptions | undefined
  if (!target) return
  if (target.group !== props.group) return

  const found = messages.value.find(
    (item) =>
      (target.id !== undefined && item.id === target.id) ||
      (item.summary === target.summary &&
        item.detail === target.detail &&
        item.group === target.group)
  )
  if (found) {
    removeMessageById(found.id, 'silent')
  }
}

function onRemoveGroup(payload?: unknown): void {
  const group = payload as string | undefined
  if (group !== props.group) return
  for (const item of [...messages.value]) {
    clearMessageTimer(item.id)
  }
  messages.value = []
  release()
}

function onRemoveAllGroups(): void {
  for (const item of [...messages.value]) {
    clearMessageTimer(item.id)
  }
  messages.value = []
  release()
}

const appToastBus = inject(SNC_TOAST_BUS_SYMBOL, null)
const subscribedBuses: SncToastEventBus[] = appToastBus
  ? [appToastBus, sncToastEventBus]
  : [sncToastEventBus]

onMounted(() => {
  for (const bus of subscribedBuses) {
    bus.on('add', onAdd)
    bus.on('remove', onRemove)
    bus.on('remove-group', onRemoveGroup)
    bus.on('remove-all-groups', onRemoveAllGroups)
  }
})

onBeforeUnmount(() => {
  for (const bus of subscribedBuses) {
    bus.off('add', onAdd)
    bus.off('remove', onRemove)
    bus.off('remove-group', onRemoveGroup)
    bus.off('remove-all-groups', onRemoveAllGroups)
  }
  for (const timer of timers.values()) {
    clearTimeout(timer)
  }
  timers.clear()
})
</script>

<template>
  <Teleport :to="isTeleportDisabled ? 'body' : appendTo" :disabled="isTeleportDisabled">
    <div
      v-bind="
        pt('root', {
          class: ['snc-toast', `snc-toast-${position}`],
          style: { zIndex: containerZIndex }
        })
      "
    >
      <TransitionGroup name="snc-toast-item" tag="div" class="snc-toast-list">
        <div
          v-for="msg in messages"
          :key="msg.id"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          v-bind="
            pt('message', {
              class: [
                'snc-toast-message',
                `snc-toast-message-${msg.severity ?? 'info'}`,
                msg.styleClass
              ]
            })
          "
        >
          <slot
            name="container"
            :message="msg"
            :close-callback="() => removeMessageById(msg.id, 'close')"
          >
            <div
              v-bind="
                pt('messageContent', {
                  class: ['snc-toast-message-content', msg.contentStyleClass]
                })
              "
            >
              <slot
                name="message"
                :message="msg"
                :close-callback="() => removeMessageById(msg.id, 'close')"
              >
                <span
                  v-if="resolveIcon(msg.severity)"
                  v-bind="pt('messageIcon', { class: 'snc-toast-message-icon' })"
                >
                  <SncIcon :icon="resolveIcon(msg.severity)" :size="18" />
                </span>

                <div v-bind="pt('messageText', { class: 'snc-toast-message-text' })">
                  <span v-if="msg.summary" v-bind="pt('summary', { class: 'snc-toast-summary' })">
                    {{ msg.summary }}
                  </span>
                  <div
                    v-if="msg.detail !== undefined && msg.detail !== ''"
                    v-bind="pt('detail', { class: 'snc-toast-detail' })"
                  >
                    {{ msg.detail }}
                  </div>
                </div>
              </slot>

              <button
                v-if="msg.closable !== false"
                type="button"
                :aria-label="locale.aria.close"
                v-bind="pt('closeButton', { class: 'snc-toast-close-button' })"
                @click="removeMessageById(msg.id, 'close')"
              >
                <SncIconClose :size="16" v-bind="pt('closeIcon')" />
              </button>
            </div>
          </slot>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
