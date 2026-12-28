<script setup lang="ts">
import {
  SncIcon,
  SncIconCheckCircle,
  SncIconPlus,
  SncIconSettings,
  SncIconSpinner,
  SncIconTrash
} from 'ui-kit-sncard/icons'

const iconMap = {
  SncIconPlus,
  SncIconTrash,
  SncIconSettings,
  SncIconSpinner,
  SncIconCheckCircle
}

const playgroundControls = [
  {
    name: 'iconName',
    label: 'Иконка',
    type: 'select' as const,
    default: 'SncIconSettings',
    options: Object.keys(iconMap)
  },
  {
    name: 'size',
    label: 'Размер (px)',
    type: 'number' as const,
    default: 24,
    min: 12,
    max: 64,
    step: 4
  },
  {
    name: 'strokeWidth',
    label: 'Толщина штриха',
    type: 'number' as const,
    default: 2,
    min: 1,
    max: 3,
    step: 0.25
  },
  {
    name: 'spin',
    label: 'Вращение (spin)',
    type: 'boolean' as const,
    default: false
  }
]

const cssTokens = [
  {
    name: '--snc-icon-size',
    defaultValue: '1rem',
    description: 'Базовый размер иконки по умолчанию.'
  },
  {
    name: '--snc-icon-current-size',
    defaultValue: 'var(--snc-icon-size)',
    description: 'Вычисленный размер конкретного экземпляра из пропа size.'
  }
]

const basicDemoCode = `<SncIcon :icon="SncIconPlus" :size="18" />
<SncIcon :icon="SncIconCheckCircle" :size="24" style="color: var(--snc-primary-color)" />
<SncIcon :icon="SncIconSpinner" :size="24" spin />`

const customSvgDemoCode = `<SncIcon :size="28">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="9" />
    <path d="M9 12l2 2 4-4" />
  </svg>
</SncIcon>`
</script>

# SncIcon

Универсальная обёртка для отображения иконок `SncIcon*` из `ui-kit-sncard/icons` или произвольных пользовательских SVG.

## Импорт

```ts
import { SncIcon, SncIconPlus } from 'ui-kit-sncard/icons'
```

## Интерактивный Playground

<SncPlayground component-name="SncIcon" :controls="playgroundControls">
  <template #default="{ values }">
    <div style="display: flex; align-items: center; gap: 1rem">
      <SncIcon
        :icon="iconMap[String(values.iconName) as keyof typeof iconMap]"
        :size="Number(values.size)"
        :stroke-width="Number(values.strokeWidth)"
        :spin="Boolean(values.spin)"
        style="color: var(--snc-primary-color)"
      />
      <span>{{ values.iconName }} ({{ values.size }}px)</span>
    </div>
  </template>
</SncPlayground>

## Примеры

### Базовое использование и вращение

<Demo title="Размеры и анимация spin" :code="basicDemoCode">
  <div style="display: flex; align-items: center; gap: 1.25rem">
    <SncIcon :icon="SncIconPlus" :size="18" />
    <SncIcon :icon="SncIconCheckCircle" :size="24" style="color: var(--snc-primary-color)" />
    <SncIcon :icon="SncIconTrash" :size="24" style="color: var(--snc-red-500)" />
    <SncIcon :icon="SncIconSpinner" :size="24" spin />
  </div>
</Demo>

### Пользовательский SVG через слот

<Demo title="Кастомный SVG в слоте по умолчанию" :code="customSvgDemoCode">
  <SncIcon :size="28" style="color: var(--snc-primary-color)">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  </SncIcon>
</Demo>

## API

<ApiTable component="SncIcon" :css-tokens="cssTokens" />

## Accessibility

- Обёртка `<SncIcon>` и все SVG-компоненты `SncIcon*` помечены `aria-hidden="true"`, так как являются декоративными.
- При использовании иконки внутри кнопки без текста обязательно задавайте `aria-label` на самой кнопке.
