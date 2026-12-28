<script setup lang="ts">
import { ref } from 'vue'
import { SncSplitButton } from 'ui-kit-sncard'
import { SncIconCopy, SncIconSave, SncIconTrash } from 'ui-kit-sncard/icons'

const status = ref('Нажмите кнопку или выберите действие из списка')

const actions = [
  { label: 'Сохранить как копию', icon: SncIconCopy, command: () => (status.value = 'Сохранено как копия') },
  { separator: true },
  { label: 'Удалить', icon: SncIconTrash, command: () => (status.value = 'Удалено') }
]

const playgroundControls = [
  { name: 'label', label: 'label', type: 'text' as const, default: 'Сохранить' },
  {
    name: 'severity',
    label: 'severity',
    type: 'select' as const,
    options: ['', 'secondary', 'info', 'success', 'warn', 'danger', 'contrast'],
    default: ''
  },
  {
    name: 'size',
    label: 'size',
    type: 'select' as const,
    options: ['', 'small', 'large'],
    default: ''
  },
  { name: 'outlined', label: 'outlined', type: 'boolean' as const, default: false },
  { name: 'rounded', label: 'rounded', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncSplitButton label="Сохранить" :icon="SncIconSave" :model="actions" @click="onSave" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Общий контейнер составной кнопки.' },
  { name: 'pcButton', element: 'SncButton', description: 'Основная кнопка действия.' },
  { name: 'pcDropdown', element: 'SncButton', description: 'Кнопка раскрытия выпадающего меню.' },
  { name: 'pcMenu', element: 'SncMenu', description: 'Всплывающее меню дополнительных действий.' }
]

const cssTokens = [
  { name: '--snc-splitbutton-border-radius', defaultValue: 'var(--snc-form-field-border-radius)', description: 'Скругление внешней рамки.' }
]
</script>

# SncSplitButton

Составная кнопка, объединяющая основное действие (`SncButton`) и выпадающий список дополнительных команд (`SncMenu`).

## Импорт

```ts
import { SncSplitButton } from 'ui-kit-sncard'
// или точечно
import SncSplitButton from 'ui-kit-sncard/splitbutton'
```

## Интерактивный Playground

<SncPlayground component-name="SncSplitButton" :controls="playgroundControls">
  <template #default="{ values }">
    <SncSplitButton :label="String(values.label)" :icon="SncIconSave" :model="actions" :severity="(values.severity || undefined) as any" :size="(values.size || undefined) as any" :outlined="Boolean(values.outlined)" :rounded="Boolean(values.rounded)" :disabled="Boolean(values.disabled)" @click="status = 'Основное сохранение'" />
  </template>
</SncPlayground>

## Примеры

### Базовое использование

<Demo title="Basic" :code="basicCode">
  <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start">
    <SncSplitButton label="Сохранить" :icon="SncIconSave" :model="actions" @click="status = 'Основное сохранение'" />
    <span style="font-size: 0.875rem; color: var(--snc-text-muted-color)">{{ status }}</span>
  </div>
</Demo>

## API

<ApiTable component="SncSplitButton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Кнопка раскрытия меню имеет `aria-haspopup="menu"`, `aria-expanded` и `aria-label`.
- Всплывающее меню закрывается по `Escape` и клику снаружи.
