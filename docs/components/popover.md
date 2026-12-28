<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncPopover } from 'ui-kit-sncard'

const popoverRef = ref<InstanceType<typeof SncPopover> | null>(null)

function toggle(event: MouseEvent) {
  popoverRef.value?.toggle(event)
}

const basicCode = `<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncPopover } from 'ui-kit-sncard'

const op = ref<InstanceType<typeof SncPopover> | null>(null)
const toggle = (event: MouseEvent) => op.value?.toggle(event)
<\/script>

<template>
  <SncButton label="Открыть Popover" @click="toggle" />
  <SncPopover ref="op">
    <div>Произвольное содержимое поповера</div>
  </SncPopover>
</template>`

const ptSections = [
  { name: 'root', element: 'div[role="dialog"]', description: 'Плавающий контейнер поповера.' },
  { name: 'arrow', element: 'div', description: 'Стрелка-указатель.' },
  { name: 'content', element: 'div', description: 'Область содержимого.' }
]

const cssTokens = [
  {
    name: '--snc-popover-background',
    defaultValue: 'var(--snc-overlay-background)',
    description: 'Фон поповера.'
  },
  {
    name: '--snc-popover-border-color',
    defaultValue: 'var(--snc-overlay-border-color)',
    description: 'Цвет рамки.'
  },
  {
    name: '--snc-popover-gutter',
    defaultValue: '10px',
    description: 'Отступ от элемента-триггера.'
  }
]
</script>

# SncPopover

Плавающая панель на `@floating-ui/dom` со стрелкой, автопереворотом и методами `toggle(event, target?)`, `show(event, target?)`, `hide()`.

## Импорт

```ts
import { SncPopover } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Базовый SncPopover" :code="basicCode">
  <SncButton label="Открыть Popover" @click="toggle" />
  <SncPopover ref="popoverRef">
    <div style="min-width: 14rem">
      <div style="font-weight: 600; margin-bottom: 0.4rem">Быстрые действия</div>
      <div style="font-size: 0.875rem; color: var(--snc-text-muted-color)">
        Позиционируется через @floating-ui/dom и закрывается по клику вне области или Esc.
      </div>
    </div>
  </SncPopover>
</Demo>

## API

<ApiTable component="SncPopover" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Имеет `role="dialog"`, закрывается кликом снаружи (`dismissable`) и по `Escape` (`closeOnEscape`).
