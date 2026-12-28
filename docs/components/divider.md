<script setup lang="ts">
import { SncDivider } from 'ui-kit-sncard'

const playgroundControls = [
  {
    name: 'type',
    label: 'Тип линии (type)',
    type: 'select' as const,
    default: 'solid',
    options: ['solid', 'dashed', 'dotted']
  },
  {
    name: 'align',
    label: 'Выравнивание (align)',
    type: 'select' as const,
    default: 'center',
    options: ['left', 'center', 'right']
  }
]

const basicCode = `<p>Секция 1</p>
<SncDivider />
<p>Секция 2</p>
<SncDivider type="dashed" align="center">ИЛИ</SncDivider>
<p>Секция 3</p>`

const verticalCode = `<div style="display: flex; align-items: center; height: 4rem">
  <span>Лево</span>
  <SncDivider layout="vertical" />
  <span>Право</span>
</div>`

const ptSections = [
  { name: 'root', element: 'div[role="separator"]', description: 'Корневой элемент разделителя.' },
  { name: 'content', element: 'div', description: 'Обёртка контента внутри разделителя.' }
]

const cssTokens = [
  {
    name: '--snc-divider-border-color',
    defaultValue: 'var(--snc-content-border-color)',
    description: 'Цвет линии разделителя.'
  }
]
</script>

# SncDivider

Горизонтальный или вертикальный разделитель контента с поддержкой текста в слоте и типов линий (`solid`, `dashed`, `dotted`).

## Импорт

```ts
import { SncDivider } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncDivider" :controls="playgroundControls" slot-content="Раздел">
  <template #default="{ values }">
    <SncDivider :type="values.type as any" :align="values.align as any">Раздел</SncDivider>
  </template>
</SncPlayground>

## Примеры

<Demo title="Горизонтальный разделитель" :code="basicCode">
  <div>
    <p style="margin: 0">Секция 1</p>
    <SncDivider />
    <p style="margin: 0">Секция 2</p>
    <SncDivider type="dashed" align="center">ИЛИ</SncDivider>
    <p style="margin: 0">Секция 3</p>
  </div>
</Demo>

<Demo title="Вертикальный разделитель" :code="verticalCode">
  <div style="display: flex; align-items: center; height: 4rem">
    <span>Лево</span>
    <SncDivider layout="vertical" />
    <span>Право</span>
  </div>
</Demo>

## API

<ApiTable component="SncDivider" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Автоматически задаёт `role="separator"` и `aria-orientation="horizontal" | "vertical"`.
