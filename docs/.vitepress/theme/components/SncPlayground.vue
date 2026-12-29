<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { SncIconCheck, SncIconCopy, SncIconMoon, SncIconSun } from 'ui-kit-sncard/icons'

export interface PlaygroundControl {
  name: string
  label?: string
  type: 'select' | 'boolean' | 'text' | 'number'
  default: string | number | boolean
  options?: Array<string | number>
  min?: number
  max?: number
  step?: number
}

interface Props {
  /** Имя компонента для генерации примера кода. */
  componentName: string
  /** Список настраиваемых пропсов. */
  controls: PlaygroundControl[]
  /** Внутреннее содержимое тега для генерации кода (опционально). */
  slotContent?: string
  /** Дополнительные статичные атрибуты в генерируемом шаблоне. */
  staticAttrs?: string
}

const props = withDefaults(defineProps<Props>(), {
  slotContent: '',
  staticAttrs: ''
})

const values = reactive<Record<string, string | number | boolean>>(
  Object.fromEntries(props.controls.map((ctrl) => [ctrl.name, ctrl.default]))
)

const { isDark } = useData()
const isDarkPreview = ref(isDark.value)
const copied = ref(false)

watch(isDark, (next) => {
  isDarkPreview.value = next
})

const generatedCode = computed(() => {
  const attrs: string[] = []
  if (props.staticAttrs.trim()) {
    attrs.push(props.staticAttrs.trim())
  }

  for (const ctrl of props.controls) {
    const val = values[ctrl.name]
    if (val === ctrl.default) continue

    if (ctrl.type === 'boolean') {
      if (val === true) attrs.push(ctrl.name)
      else attrs.push(`:${ctrl.name}="false"`)
    } else if (ctrl.type === 'number') {
      attrs.push(`:${ctrl.name}="${val}"`)
    } else if (val !== '') {
      attrs.push(`${ctrl.name}="${val}"`)
    }
  }

  const attrString = attrs.length > 0 ? ` ${attrs.join(' ')}` : ''
  if (props.slotContent) {
    return `<${props.componentName}${attrString}>${props.slotContent}</${props.componentName}>`
  }
  return `<${props.componentName}${attrString} />`
})

async function copyGeneratedCode(): Promise<void> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  await navigator.clipboard.writeText(generatedCode.value)
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <div class="snc-doc-card">
    <div class="snc-doc-toolbar">
      <span class="snc-doc-toolbar-title">Playground — {{ componentName }}</span>
      <div class="snc-doc-toolbar-actions">
        <button
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': isDarkPreview }"
          @click="isDarkPreview = !isDarkPreview"
        >
          <SncIconMoon v-if="!isDarkPreview" :size="14" />
          <SncIconSun v-else :size="14" />
          <span>{{ isDarkPreview ? 'Dark' : 'Light' }}</span>
        </button>

        <button type="button" class="snc-doc-btn" @click="copyGeneratedCode">
          <SncIconCheck v-if="copied" :size="14" />
          <SncIconCopy v-else :size="14" />
          <span>{{ copied ? 'Скопировано' : 'Копировать код' }}</span>
        </button>
      </div>
    </div>

    <div
      class="snc-doc-stage vp-raw"
      :class="{ 'snc-dark': isDarkPreview }"
      :data-snc-theme="isDarkPreview ? 'dark' : 'light'"
    >
      <slot :values="values" />
    </div>

    <div class="snc-doc-playground-controls">
      <div
        v-for="ctrl in controls"
        :key="ctrl.name"
        class="snc-doc-control"
        :class="{ 'snc-doc-control--checkbox': ctrl.type === 'boolean' }"
      >
        <template v-if="ctrl.type === 'boolean'">
          <input
            :id="`pg-${componentName}-${ctrl.name}`"
            v-model="values[ctrl.name]"
            type="checkbox"
          />
          <label :for="`pg-${componentName}-${ctrl.name}`">{{ ctrl.label ?? ctrl.name }}</label>
        </template>

        <template v-else-if="ctrl.type === 'select'">
          <label :for="`pg-${componentName}-${ctrl.name}`">{{ ctrl.label ?? ctrl.name }}</label>
          <select :id="`pg-${componentName}-${ctrl.name}`" v-model="values[ctrl.name]">
            <option v-for="option in ctrl.options ?? []" :key="String(option)" :value="option">
              {{ option === '' ? 'По умолчанию' : option }}
            </option>
          </select>
        </template>

        <template v-else-if="ctrl.type === 'number'">
          <label :for="`pg-${componentName}-${ctrl.name}`">{{ ctrl.label ?? ctrl.name }}</label>
          <input
            :id="`pg-${componentName}-${ctrl.name}`"
            v-model.number="values[ctrl.name]"
            type="number"
            :min="ctrl.min"
            :max="ctrl.max"
            :step="ctrl.step ?? 1"
          />
        </template>

        <template v-else>
          <label :for="`pg-${componentName}-${ctrl.name}`">{{ ctrl.label ?? ctrl.name }}</label>
          <input :id="`pg-${componentName}-${ctrl.name}`" v-model="values[ctrl.name]" type="text" />
        </template>
      </div>
    </div>

    <div class="snc-doc-code">
      <pre><code>{{ generatedCode }}</code></pre>
    </div>
  </div>
</template>
