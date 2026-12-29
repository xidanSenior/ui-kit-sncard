<script setup lang="ts">
import { ref, watch } from 'vue'
import { useData } from 'vitepress'
import {
  SncIconCode,
  SncIconCopy,
  SncIconCheck,
  SncIconMoon,
  SncIconSun
} from 'ui-kit-sncard/icons'

interface Props {
  /** Заголовок примера в шапке блока. */
  title?: string
  /** Исходный код примера для показа и копирования. */
  code?: string
  /** Развернуть блок кода сразу. */
  defaultExpanded?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Пример',
  code: '',
  defaultExpanded: false
})

const { isDark } = useData()
const isDarkPreview = ref(isDark.value)
const showCode = ref(props.defaultExpanded)
const copied = ref(false)

watch(isDark, (next) => {
  isDarkPreview.value = next
})

async function copyCode(): Promise<void> {
  if (!props.code || typeof navigator === 'undefined' || !navigator.clipboard) return
  await navigator.clipboard.writeText(props.code)
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <div class="snc-doc-card">
    <div class="snc-doc-toolbar">
      <span class="snc-doc-toolbar-title">{{ title }}</span>
      <div class="snc-doc-toolbar-actions">
        <button
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': isDarkPreview }"
          :title="isDarkPreview ? 'Светлая тема превью' : 'Тёмная тема превью'"
          @click="isDarkPreview = !isDarkPreview"
        >
          <SncIconMoon v-if="!isDarkPreview" :size="14" />
          <SncIconSun v-else :size="14" />
          <span>{{ isDarkPreview ? 'Dark' : 'Light' }}</span>
        </button>

        <button
          v-if="code"
          type="button"
          class="snc-doc-btn"
          :title="copied ? 'Скопировано' : 'Скопировать код'"
          @click="copyCode"
        >
          <SncIconCheck v-if="copied" :size="14" />
          <SncIconCopy v-else :size="14" />
          <span>{{ copied ? 'Скопировано' : 'Копировать' }}</span>
        </button>

        <button
          v-if="code || $slots.code"
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': showCode }"
          @click="showCode = !showCode"
        >
          <SncIconCode :size="14" />
          <span>{{ showCode ? 'Скрыть код' : 'Код' }}</span>
        </button>
      </div>
    </div>

    <div
      class="snc-doc-stage vp-raw"
      :class="{ 'snc-dark': isDarkPreview }"
      :data-snc-theme="isDarkPreview ? 'dark' : 'light'"
    >
      <slot />
    </div>

    <div v-if="showCode && (code || $slots.code)" class="snc-doc-code">
      <slot name="code">
        <pre><code>{{ code }}</code></pre>
      </slot>
    </div>
  </div>
</template>
