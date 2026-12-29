<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePassThrough } from '../../composables/usePassThrough'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconChevronDown } from '../../icons'
import SncButton from '../button/SncButton.vue'
import SncMenu from '../menu/SncMenu.vue'
import type { SncSplitButtonPassThroughSections, SncSplitButtonProps } from './types'

defineOptions({
  name: 'SncSplitButton'
})

const props = withDefaults(defineProps<SncSplitButtonProps>(), {
  model: () => [],
  outlined: false,
  text: false,
  rounded: false,
  raised: false,
  plain: false,
  disabled: false,
  loading: false,
  appendTo: 'body'
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const locale = useSncLocale()
const resolvedMenuButtonAriaLabel = computed(
  () => props.menuButtonAriaLabel ?? locale.value.aria.showActions ?? 'Показать дополнительные действия'
)

const rootRef = ref<HTMLElement | null>(null)
const dropdownBtnRef = ref<{ $el?: HTMLElement } | null>(null)
const menuRef = ref<InstanceType<typeof SncMenu> | null>(null)
const isMenuOpen = ref(false)

function onMainClick(event: MouseEvent): void {
  if (props.disabled || props.loading) return
  emit('click', event)
}

function onDropdownClick(event: MouseEvent): void {
  if (props.disabled) return
  const target =
    dropdownBtnRef.value?.$el instanceof HTMLElement
      ? dropdownBtnRef.value.$el
      : (rootRef.value ?? undefined)
  menuRef.value?.toggle(event, target)
}

const { pt } = usePassThrough<SncSplitButtonPassThroughSections, SncSplitButtonProps>(
  'splitbutton',
  {
    props,
    pt: () => props.pt,
    state: () => ({ open: isMenuOpen.value })
  }
)
</script>

<template>
  <div
    ref="rootRef"
    v-bind="
      pt('root', {
        class: [
          'snc-splitbutton',
          {
            'snc-splitbutton-raised': raised,
            'snc-splitbutton-rounded': rounded
          }
        ]
      })
    "
  >
    <SncButton
      class="snc-splitbutton-button"
      :label="label"
      :icon="icon"
      :severity="severity"
      :size="size"
      :outlined="outlined"
      :text="text"
      :rounded="rounded"
      :plain="plain"
      :disabled="disabled"
      :loading="loading"
      v-bind="pt('pcButton')"
      @click="onMainClick"
    >
      <template v-if="$slots.icon" #icon>
        <slot name="icon" />
      </template>
      <template v-if="$slots.default" #default>
        <slot />
      </template>
    </SncButton>

    <SncButton
      ref="dropdownBtnRef"
      class="snc-splitbutton-dropdown"
      :severity="severity"
      :size="size"
      :outlined="outlined"
      :text="text"
      :rounded="rounded"
      :plain="plain"
      :disabled="disabled"
      aria-haspopup="menu"
      :aria-expanded="isMenuOpen"
      :aria-label="resolvedMenuButtonAriaLabel"
      v-bind="pt('pcDropdown')"
      @click="onDropdownClick"
    >
      <slot name="dropdownicon">
        <SncIcon :icon="dropdownIcon ?? SncIconChevronDown" />
      </slot>
    </SncButton>

    <SncMenu
      ref="menuRef"
      :model="model"
      popup
      :append-to="appendTo"
      v-bind="pt('pcMenu')"
      @show="isMenuOpen = true"
      @hide="isMenuOpen = false"
    >
      <template v-if="$slots.item" #item="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>
    </SncMenu>
  </div>
</template>
