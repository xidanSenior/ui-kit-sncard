<script setup lang="ts">
import { SncAvatar } from 'ui-kit-sncard'
import { SncIconUser } from 'ui-kit-sncard/icons'

const playgroundControls = [
  { name: 'label', label: 'Инициалы (label)', type: 'text' as const, default: 'ИП' },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: 'normal',
    options: ['normal', 'large', 'xlarge']
  },
  {
    name: 'shape',
    label: 'Форма (shape)',
    type: 'select' as const,
    default: 'circle',
    options: ['square', 'circle']
  }
]

const basicCode = `<SncAvatar label="АБ" />
<SncAvatar label="ИВ" size="large" shape="circle" />
<SncAvatar :icon="SncIconUser" size="xlarge" shape="circle" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер аватара.' },
  { name: 'label', element: 'span', description: 'Текстовые инициалы.' },
  { name: 'icon', element: 'span', description: 'Контейнер иконки.' },
  { name: 'image', element: 'img', description: 'Изображение аватара.' }
]

const cssTokens = [
  { name: '--snc-avatar-width', defaultValue: '2rem', description: 'Ширина базового аватара.' },
  { name: '--snc-avatar-height', defaultValue: '2rem', description: 'Высота базового аватара.' },
  {
    name: '--snc-avatar-background',
    defaultValue: 'var(--snc-surface-200)',
    description: 'Фон аватара.'
  }
]
</script>

# SncAvatar

Компонент для отображения инициалов, иконки или изображения пользователя.

## Импорт

```ts
import { SncAvatar } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncAvatar" :controls="playgroundControls">
  <template #default="{ values }">
    <SncAvatar
      :label="String(values.label)"
      :size="values.size as any"
      :shape="values.shape as any"
    />
  </template>
</SncPlayground>

## Примеры

<Demo title="Инициалы, иконка и размеры" :code="basicCode">
  <div style="display: flex; align-items: center; gap: 0.75rem">
    <SncAvatar label="АБ" />
    <SncAvatar label="ИВ" size="large" shape="circle" />
    <SncAvatar :icon="SncIconUser" size="xlarge" shape="circle" />
  </div>
</Demo>

## API

<ApiTable component="SncAvatar" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Передавайте `aria-label` (используется и как `alt` для `<img>`) или `aria-labelledby`, если аватар несёт смысловую информацию.
