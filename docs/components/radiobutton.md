<script setup lang="ts">
import { ref } from 'vue'
import { SncRadioButton } from 'ui-kit-sncard'

const playgroundVal = ref('a')
const selectedPlan = ref('pro')

const playgroundControls = [
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  {
    name: 'variant',
    label: 'Вариант (variant)',
    type: 'select' as const,
    default: 'outlined',
    options: ['outlined', 'filled']
  },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const groupCode = `<SncRadioButton v-model="plan" input-id="plan-free" name="plan" value="free" />
<SncRadioButton v-model="plan" input-id="plan-pro" name="plan" value="pro" />
<SncRadioButton v-model="plan" input-id="plan-ent" name="plan" value="enterprise" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер радиокнопки.' },
  { name: 'input', element: 'input', description: 'Нативный input[type="radio"].' },
  { name: 'box', element: 'div', description: 'Внешний круг радиокнопки.' },
  { name: 'icon', element: 'div', description: 'Внутренняя точка выбранного состояния.' }
]

const cssTokens = [
  { name: '--snc-radiobutton-width', defaultValue: '1.25rem', description: 'Диаметр радиокнопки.' },
  {
    name: '--snc-radiobutton-checked-background',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Фон выбранного состояния.'
  }
]
</script>

# SncRadioButton

Радиокнопка для выбора одного варианта из группы с поддержкой размеров, `variant` и `invalid`.

## Импорт

```ts
import { SncRadioButton } from 'ui-kit-sncard'
// или точечно
import SncRadioButton from 'ui-kit-sncard/radiobutton'
```

## Интерактивный Playground

<SncPlayground component-name="SncRadioButton" :controls="playgroundControls">
  <template #default="{ values }">
    <div style="display: flex; align-items: center; gap: 1rem">
      <div style="display: flex; align-items: center; gap: 0.5rem">
        <SncRadioButton v-model="playgroundVal" input-id="rb-pg-a" name="pg" value="a" :size="(values.size || undefined) as any" :variant="values.variant as any" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
        <label for="rb-pg-a">Вариант A</label>
      </div>
      <div style="display: flex; align-items: center; gap: 0.5rem">
        <SncRadioButton v-model="playgroundVal" input-id="rb-pg-b" name="pg" value="b" :size="(values.size || undefined) as any" :variant="values.variant as any" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
        <label for="rb-pg-b">Вариант B</label>
      </div>
    </div>
  </template>
</SncPlayground>

## Примеры

### Группа радиокнопок

<Demo title="Group" :code="groupCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 1rem">
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncRadioButton v-model="selectedPlan" input-id="plan-free" name="plan" value="free" />
      <label for="plan-free">Базовый</label>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncRadioButton v-model="selectedPlan" input-id="plan-pro" name="plan" value="pro" />
      <label for="plan-pro">Профессиональный</label>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem">
      <SncRadioButton v-model="selectedPlan" input-id="plan-ent" name="plan" value="enterprise" />
      <label for="plan-ent">Корпоративный</label>
    </div>
  </div>
</Demo>

## API

<ApiTable component="SncRadioButton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Основан на нативном `<input type="radio">`: переключение между элементами с одинаковым `name` работает стрелками клавиатуры.
