<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useFocusTrap } from '../../composables/useFocusTrap'
import { useId } from '../../composables/useId'
import { mergePassThroughAttrs, usePassThrough } from '../../composables/usePassThrough'
import { useScrollLock } from '../../composables/useScrollLock'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIconClose } from '../../icons'
import type { SncPassThroughObject } from '../../types'
import type { SncDrawerPassThroughSections, SncDrawerProps } from './types'

defineOptions({
  name: 'SncDrawer',
  inheritAttrs: false
})

const props = withDefaults(defineProps<SncDrawerProps>(), {
  visible: false,
  position: 'left',
  modal: true,
  closable: true,
  dismissableMask: true,
  closeOnEscape: true,
  blockScroll: false,
  appendTo: 'body'
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  show: []
  hide: []
  'after-hide': []
}>()

const attrs = useAttrs()
const locale = useSncLocale()
const drawerRef = ref<HTMLElement | null>(null)
const drawerId = useId(undefined, 'snc-drawer')
const titleId = `${drawerId}-title`
const { zIndex, allocate, release } = useZIndex('modal')

const isTeleportDisabled = computed(() => props.appendTo === 'self')

const { pt } = usePassThrough<SncDrawerPassThroughSections, SncDrawerProps>('drawer', {
  props,
  pt: () => props.pt
})

function close(): void {
  if (!props.visible) return
  emit('update:visible', false)
  emit('hide')
}

function onMaskClick(event: MouseEvent): void {
  if (props.dismissableMask && event.target === event.currentTarget) {
    close()
  }
}

watch(
  () => props.visible,
  (next) => {
    if (next) {
      allocate()
      emit('show')
    } else {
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

useFocusTrap(drawerRef, () => props.visible && props.modal)
useScrollLock(() => props.visible && props.blockScroll)

const maskClasses = computed(() => [
  'snc-drawer-mask',
  `snc-drawer-mask-${props.position}`,
  {
    'snc-overlay-mask': props.modal
  }
])

const drawerClasses = computed(() => ['snc-drawer', `snc-drawer-${props.position}`])
</script>

<template>
  <Teleport :to="isTeleportDisabled ? 'body' : appendTo" :disabled="isTeleportDisabled">
    <Transition name="snc-mask" @after-leave="emit('after-hide')">
      <div
        v-if="visible"
        v-bind="pt('mask', { class: maskClasses, style: { zIndex } })"
        @mousedown.self="onMaskClick"
      >
        <Transition :name="`snc-drawer-slide-${position}`" appear>
          <div
            ref="drawerRef"
            role="dialog"
            :aria-modal="modal ? 'true' : undefined"
            :aria-labelledby="header && !$slots.header ? titleId : undefined"
            tabindex="-1"
            v-bind="
              pt(
                'root',
                mergePassThroughAttrs({ class: drawerClasses }, attrs as SncPassThroughObject)
              )
            "
          >
            <slot name="container" :close-callback="close">
              <div
                v-if="header || $slots.header || closable"
                v-bind="pt('header', { class: 'snc-drawer-header' })"
              >
                <slot name="header">
                  <span
                    v-if="header"
                    :id="titleId"
                    v-bind="pt('title', { class: 'snc-drawer-title' })"
                  >
                    {{ header }}
                  </span>
                </slot>

                <button
                  v-if="closable"
                  type="button"
                  :aria-label="locale.aria.close"
                  v-bind="pt('closeButton', { class: 'snc-drawer-close-button' })"
                  @click="close"
                >
                  <slot name="closeicon">
                    <SncIconClose :size="16" />
                  </slot>
                </button>
              </div>

              <div v-bind="pt('content', { class: 'snc-drawer-content' })">
                <slot />
              </div>

              <div v-if="$slots.footer" v-bind="pt('footer', { class: 'snc-drawer-footer' })">
                <slot name="footer" />
              </div>
            </slot>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
