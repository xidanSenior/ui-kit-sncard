<script setup lang="ts">
import { ref } from 'vue'
import { SncToggleSwitch } from 'ui-kit-sncard'
import { SncIconCheck, SncIconClose } from 'ui-kit-sncard/icons'

const playgroundVal = ref(true)
const notifications = ref(true)
const customState = ref('enabled')

const playgroundControls = [
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncToggleSwitch v-model="notifications" />`

const customCode = `<SncToggleSwitch v-model="status" true-value="enabled" false-value="disabled">
  <template #handle="{ checked }">
    <SncIconCheck v-if="checked" />
    <SncIconClose v-else />
  </template>
</SncToggleSwitch>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер переключателя.' },
  { name: 'input', element: 'input', description: 'Нативный input с role="switch".' },
  { name: 'slider', element: 'div', description: 'Фоновая дорожка переключателя.' },
  { name: 'handle', element: 'div', description: 'Подвижный бегунок.' }
]

const cssTokens = [
  { name: '--snc-toggleswitch-width', defaultValue: '2.5rem', description: 'Ширина дорожки.' },
  { name: '--snc-toggleswitch-height', defaultValue: '1.5rem', description: 'Высота дорожки.' },
  {
    name: '--snc-toggleswitch-checked-background',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Фон включённого состояния.'
  }
]
</script>

# SncToggleSwitch

Переключатель булевых или произвольных (`trueValue` / `falseValue`) состояний с поддержкой кастомного слота `#handle`.

## Импорт

```ts
import { SncToggleSwitch } from 'ui-kit-sncard'
// или точечно
import SncToggleSwitch from 'ui-kit-sncard/toggleswitch'
```

## Интерактивный Playground

<SncPlayground component-name="SncToggleSwitch" :controls="playgroundControls">
  <template #default="{ values }">
    <SncToggleSwitch v-model="playgroundVal" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Базовый переключатель

<Demo title="Basic" :code="basicCode">
  <div style="display: flex; align-items: center; gap: 0.75rem">
    <SncToggleSwitch v-model="notifications" input-id="ts-notif" />
    <label for="ts-notif">Уведомления: {{ notifications ? 'включены' : 'выключены' }}</label>
  </div>
</Demo>

### Кастомные значения и иконка в бегунке

<Demo title="Custom Values & Handle Slot" :code="customCode">
  <div style="display: flex; align-items: center; gap: 0.75rem">
    <SncToggleSwitch v-model="customState" true-value="enabled" false-value="disabled">
      <template #handle="{ checked }">
        <SncIconCheck v-if="checked" />
        <SncIconClose v-else />
      </template>
    </SncToggleSwitch>
    <span>Статус: {{ customState }}</span>
  </div>
</Demo>

## API

<ApiTable component="SncToggleSwitch" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `<input type="checkbox" role="switch">` с актуальным `aria-checked`.
- Управляется клавишей `Space`.
