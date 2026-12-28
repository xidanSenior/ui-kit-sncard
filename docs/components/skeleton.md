<script setup lang="ts">
import { SncSkeleton } from 'ui-kit-sncard'

const playgroundControls = [
  {
    name: 'shape',
    label: 'Форма (shape)',
    type: 'select' as const,
    default: 'rectangle',
    options: ['rectangle', 'circle']
  },
  { name: 'width', label: 'Ширина (width)', type: 'text' as const, default: '100%' },
  { name: 'height', label: 'Высота (height)', type: 'text' as const, default: '1.25rem' },
  {
    name: 'animation',
    label: 'Анимация (animation)',
    type: 'select' as const,
    default: 'wave',
    options: ['wave', 'none']
  }
]

const basicCode = `<div style="display: flex; align-items: center; gap: 0.75rem">
  <SncSkeleton shape="circle" size="3rem" />
  <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem">
    <SncSkeleton width="10rem" />
    <SncSkeleton width="60%" height="0.75rem" />
  </div>
</div>`

const ptSections = [{ name: 'root', element: 'div', description: 'Корневой элемент заглушки.' }]

const cssTokens = [
  {
    name: '--snc-skeleton-background',
    defaultValue: 'var(--snc-surface-200)',
    description: 'Базовый фон скелетона.'
  },
  {
    name: '--snc-skeleton-animation-background',
    defaultValue: 'rgba(255, 255, 255, 0.4)',
    description: 'Блик волны перелива.'
  }
]
</script>

# SncSkeleton

Анимированная заглушка-плейсхолдер на время загрузки данных.

## Импорт

```ts
import { SncSkeleton } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncSkeleton" :controls="playgroundControls">
  <template #default="{ values }">
    <SncSkeleton
      :shape="values.shape as any"
      :width="String(values.width)"
      :height="String(values.height)"
      :animation="values.animation as any"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Заглушка карточки профиля" :code="basicCode">
  <div style="display: flex; align-items: center; gap: 0.75rem; max-width: 24rem">
    <SncSkeleton shape="circle" size="3rem" />
    <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem">
      <SncSkeleton width="10rem" />
      <SncSkeleton width="60%" height="0.75rem" />
    </div>
  </div>
</Demo>

## API

<ApiTable component="SncSkeleton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Помечен `aria-hidden="true"`. На внешнем контейнере загружаемой области рекомендуется указывать `aria-busy="true"`.
