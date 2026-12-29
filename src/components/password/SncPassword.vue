<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEscapeStack } from '../../composables/useEscapeStack'
import { useId } from '../../composables/useId'
import { useOverlayPosition } from '../../composables/useOverlayPosition'
import { usePassThrough } from '../../composables/usePassThrough'
import { useZIndex } from '../../composables/useZIndex'
import { useSncLocale } from '../../config/plugin'
import { SncIcon, SncIconEye, SncIconEyeOff } from '../../icons'
import type { SncPasswordPassThroughSections, SncPasswordProps } from './types'

defineOptions({
  name: 'SncPassword'
})

const DEFAULT_MEDIUM_REGEX =
  '^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})'
const DEFAULT_STRONG_REGEX = '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})'

const props = withDefaults(defineProps<SncPasswordProps>(), {
  mediumRegex: DEFAULT_MEDIUM_REGEX,
  strongRegex: DEFAULT_STRONG_REGEX,
  feedback: true,
  toggleMask: false,
  appendTo: 'body',
  disabled: false,
  readonly: false,
  invalid: false,
  fluid: false,
  variant: 'outlined'
})

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const locale = useSncLocale()
const overlayId = useId(undefined, 'snc-password-panel')

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const overlayRef = ref<HTMLElement | null>(null)

const unmasked = ref(false)
const focused = ref(false)
const overlayVisible = ref(false)

const { zIndex, allocate: allocateZIndex, release: releaseZIndex } = useZIndex('overlay')

const { floatingStyles } = useOverlayPosition(rootRef, overlayRef, {
  placement: 'bottom-start',
  offset: 6,
  enabled: overlayVisible
})

useEscapeStack(overlayVisible, (event) => {
  event.preventDefault()
  overlayVisible.value = false
  releaseZIndex()
})

const isFilled = computed(
  () => props.modelValue !== null && props.modelValue !== undefined && props.modelValue !== ''
)

function compileStrengthRegex(pattern: string | RegExp): RegExp | null {
  if (pattern instanceof RegExp) return pattern
  try {
    return new RegExp(pattern)
  } catch {
    return null
  }
}

const strongRegExp = computed(() => compileStrengthRegex(props.strongRegex))
const mediumRegExp = computed(() => compileStrengthRegex(props.mediumRegex))

const strength = computed<'empty' | 'weak' | 'medium' | 'strong'>(() => {
  const val = props.modelValue ?? ''
  if (!val) return 'empty'

  if (strongRegExp.value?.test(val)) return 'strong'
  if (mediumRegExp.value?.test(val)) return 'medium'

  return 'weak'
})

const meterWidth = computed(() => {
  switch (strength.value) {
    case 'weak':
      return '33.33%'
    case 'medium':
      return '66.66%'
    case 'strong':
      return '100%'
    default:
      return '0%'
  }
})

const infoText = computed(() => {
  switch (strength.value) {
    case 'weak':
      return props.weakLabel ?? locale.value.weak
    case 'medium':
      return props.mediumLabel ?? locale.value.medium
    case 'strong':
      return props.strongLabel ?? locale.value.strong
    default:
      return props.promptLabel ?? locale.value.passwordPrompt
  }
})

const teleportTarget = computed(() => (props.appendTo === 'self' ? 'body' : props.appendTo))
const teleportDisabled = computed(() => props.appendTo === 'self')

const { pt } = usePassThrough<SncPasswordPassThroughSections, SncPasswordProps>('password', {
  props,
  pt: () => props.pt,
  state: () => ({
    unmasked: unmasked.value,
    focused: focused.value,
    strength: strength.value
  })
})

const rootClasses = computed(() => [
  'snc-password',
  'snc-inputwrapper',
  {
    'snc-password-toggle-mask': props.toggleMask,
    'snc-password-fluid': props.fluid,
    'snc-fluid': props.fluid,
    'snc-inputwrapper-filled': isFilled.value,
    'snc-inputwrapper-focus': focused.value,
    'snc-invalid': props.invalid,
    'snc-disabled': props.disabled
  }
])

const inputClasses = computed(() => [
  'snc-inputtext',
  'snc-password-input',
  {
    'snc-filled': isFilled.value,
    'snc-variant-filled': props.variant === 'filled',
    'snc-invalid': props.invalid,
    'snc-inputtext-sm': props.size === 'small',
    'snc-inputtext-lg': props.size === 'large'
  }
])

function onInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
}

function onFocus(event: FocusEvent): void {
  focused.value = true
  if (props.feedback && !props.readonly && !props.disabled) {
    allocateZIndex()
    overlayVisible.value = true
  }
  emit('focus', event)
}

function onBlur(event: FocusEvent): void {
  focused.value = false
  if (overlayVisible.value) {
    overlayVisible.value = false
    releaseZIndex()
  }
  emit('blur', event)
}

function toggleVisibility(): void {
  if (props.disabled) return
  unmasked.value = !unmasked.value
}

function focus(): void {
  inputRef.value?.focus()
}

defineExpose({
  inputRef,
  focus
})
</script>

<template>
  <div ref="rootRef" v-bind="pt('root', { class: rootClasses })">
    <input
      :id="inputId"
      ref="inputRef"
      :type="unmasked ? 'text' : 'password'"
      :name="name"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-controls="feedback ? overlayId : undefined"
      :aria-expanded="feedback ? overlayVisible : undefined"
      v-bind="pt('input', { class: inputClasses })"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
    />

    <button
      v-if="toggleMask"
      type="button"
      class="snc-password-toggle-button"
      :disabled="disabled"
      :aria-label="
        unmasked
          ? (locale.aria.hidePassword ?? 'Скрыть пароль')
          : (locale.aria.showPassword ?? 'Показать пароль')
      "
      :aria-pressed="unmasked"
      @mousedown.prevent
      @click="toggleVisibility"
    >
      <slot v-if="unmasked" name="maskicon" :toggle-callback="toggleVisibility">
        <SncIcon
          :icon="hideIcon ?? SncIconEyeOff"
          v-bind="pt('maskIcon', { class: 'snc-password-toggle-icon' })"
        />
      </slot>
      <slot v-else name="unmaskicon" :toggle-callback="toggleVisibility">
        <SncIcon
          :icon="showIcon ?? SncIconEye"
          v-bind="pt('maskIcon', { class: 'snc-password-toggle-icon' })"
        />
      </slot>
    </button>

    <Teleport :to="teleportTarget" :disabled="teleportDisabled">
      <Transition name="snc-popover">
        <div
          v-if="feedback && overlayVisible"
          :id="overlayId"
          ref="overlayRef"
          role="status"
          aria-live="polite"
          v-bind="
            pt('overlay', {
              class: 'snc-password-overlay',
              style: { ...floatingStyles, zIndex }
            })
          "
          @mousedown.prevent
        >
          <slot name="header" />
          <slot name="content">
            <div v-bind="pt('content', { class: 'snc-password-content' })">
              <div v-bind="pt('meter', { class: 'snc-password-meter' })">
                <div
                  v-bind="
                    pt('meterLabel', {
                      class: [
                        'snc-password-meter-label',
                        strength !== 'empty' ? `snc-password-meter-${strength}` : undefined
                      ],
                      style: { width: meterWidth }
                    })
                  "
                />
              </div>
              <div v-bind="pt('meterText', { class: 'snc-password-meter-text' })">
                {{ infoText }}
              </div>
            </div>
          </slot>
          <slot name="footer" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
