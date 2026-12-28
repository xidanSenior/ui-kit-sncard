<script setup lang="ts">
import { ref } from 'vue'
import { SncKnob } from 'ui-kit-sncard'

const value = ref(60)
const temp = ref(24)

const playgroundControls = [
  { name: 'size', label: 'Размер (size)', type: 'number' as const, default: 110, min: 60, max: 200, step: 10 },
  { name: 'strokeWidth', label: 'Толщина (strokeWidth)', type: 'number' as const, default: 14, min: 4, max: 24, step: 2 },
  { name: 'showValue', label: 'showValue', type: 'boolean' as const, default: true },
  { name: 'readonly', label: 'readonly', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncKnob v-model="value" />
<SncKnob v-model="temp" :min="-20" :max="50" value-template="{value}°C" />
<SncKnob :model-value="75" value-color="#0ea5e9" range-color="#e2e8f0" readonly />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер компонента.' },
  { name: 'svg', element: 'svg[role="slider"]', description: 'Интерактивный SVG-элемент ползунка.' },
  { name: 'range', element: 'path', description: 'Фоновая дуга диапазона.' },
  { name: 'value', element: 'path', description: 'Активная дуга текущего значения.' },
  { name: 'text', element: 'text', description: 'Текстовое отображение значения.' }
]

const cssTokens = [
  { name: '--snc-knob-value-background', defaultValue: 'var(--snc-primary-color)', description: 'Цвет заполненной дуги.' },
  { name: '--snc-knob-range-background', defaultValue: 'var(--snc-surface-200)', description: 'Цвет фоновой дуги.' },
  { name: '--snc-knob-text-color', defaultValue: 'var(--snc-text-muted-color)', description: 'Цвет подписи значения.' }
]
</script>

# SncKnob

Круговой SVG-контрол для выбора и отображения числового значения в заданном диапазоне с поддержкой мыши, тач-жестов и клавиатуры.

## Импорт

```ts
import { SncKnob } from 'ui-kit-sncard'
// или точечно
import SncKnob from 'ui-kit-sncard/knob'
```

## Интерактивный Playground

<SncPlayground component-name="SncKnob" :controls="playgroundControls">
  <template #default="{ values }">
    <SncKnob
      v-model="value"
      :size="Number(values.size)"
      :stroke-width="Number(values.strokeWidth)"
      :show-value="Boolean(values.showValue)"
      :readonly="Boolean(values.readonly)"
      :disabled="Boolean(values.disabled)"
    />
  </template>
</SncPlayground>

## Примеры

### Базовое использование, шаблон значения и цвета

<Demo title="Варианты SncKnob" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 2rem">
    <SncKnob v-model="value" value-template="{value}%" />
    <SncKnob v-model="temp" :min="-20" :max="50" value-template="{value}°C" value-color="#f59e0b" />
    <SncKnob :model-value="75" value-color="#0ea5e9" readonly />
    <SncKnob :model-value="40" disabled />
  </div>
</Demo>

## API

<ApiTable component="SncKnob" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- SVG-элемент использует `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` и `aria-valuetext`.
- Клавиатурное управление: `ArrowUp`/`ArrowRight` (+`step`), `ArrowDown`/`ArrowLeft` (-`step`), `PageUp`/`PageDown` (±`step * 10`), `Home` (`min`), `End` (`max`).
