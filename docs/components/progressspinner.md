<script setup lang="ts">
import { SncProgressSpinner } from 'ui-kit-sncard'

const playgroundControls = [
  { name: 'strokeWidth', label: 'Толщина (strokeWidth)', type: 'text' as const, default: '3' },
  {
    name: 'animationDuration',
    label: 'Длительность (animationDuration)',
    type: 'select' as const,
    default: '2s',
    options: ['0.8s', '1.2s', '2s', '3s']
  }
]

const basicCode = `<SncProgressSpinner />
<SncProgressSpinner style="width: 48px; height: 48px" stroke-width="4" animation-duration="1s" />`

const ptSections = [
  { name: 'root', element: 'div[role="progressbar"]', description: 'Корневой контейнер.' },
  { name: 'spin', element: 'svg', description: 'Вращающийся SVG-элемент.' },
  { name: 'circle', element: 'circle', description: 'Кольцо прогресса.' }
]

const cssTokens = [
  {
    name: '--snc-progressspinner-color-one',
    defaultValue: 'var(--snc-red-500)',
    description: 'Первый цвет цикла анимации.'
  },
  {
    name: '--snc-progressspinner-color-two',
    defaultValue: 'var(--snc-blue-500)',
    description: 'Второй цвет цикла анимации.'
  }
]
</script>

# SncProgressSpinner

Круговой SVG-индикатор неопределённого процесса загрузки.

## Импорт

```ts
import { SncProgressSpinner } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncProgressSpinner" :controls="playgroundControls">
  <template #default="{ values }">
    <SncProgressSpinner
      style="width: 56px; height: 56px"
      :stroke-width="String(values.strokeWidth)"
      :animation-duration="String(values.animationDuration)"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Базовый и кастомный размер" :code="basicCode">
  <div style="display: flex; align-items: center; gap: 2rem">
    <SncProgressSpinner style="width: 64px; height: 64px; margin: 0" />
    <SncProgressSpinner
      style="width: 40px; height: 40px; margin: 0"
      stroke-width="4"
      animation-duration="1s"
    />
  </div>
</Demo>

## API

<ApiTable component="SncProgressSpinner" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Автоматически устанавливает `role="progressbar"` и `aria-busy="true"`.
