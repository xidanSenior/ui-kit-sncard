<script setup lang="ts">
import { SncButton } from 'ui-kit-sncard'
import { SncIconCheck, SncIconPlus, SncIconSearch, SncIconTrash } from 'ui-kit-sncard/icons'

const playgroundControls = [
  { name: 'label', label: 'Текст (label)', type: 'text' as const, default: 'Сохранить' },
  {
    name: 'severity',
    label: 'Severity',
    type: 'select' as const,
    default: '',
    options: ['', 'secondary', 'info', 'success', 'warn', 'danger', 'contrast']
  },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  { name: 'outlined', label: 'outlined', type: 'boolean' as const, default: false },
  { name: 'text', label: 'text', type: 'boolean' as const, default: false },
  { name: 'rounded', label: 'rounded', type: 'boolean' as const, default: false },
  { name: 'raised', label: 'raised', type: 'boolean' as const, default: false },
  { name: 'loading', label: 'loading', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const severitiesCode = `<SncButton label="Primary" />
<SncButton label="Secondary" severity="secondary" />
<SncButton label="Success" severity="success" />
<SncButton label="Info" severity="info" />
<SncButton label="Warn" severity="warn" />
<SncButton label="Danger" severity="danger" />
<SncButton label="Contrast" severity="contrast" />`

const variantsCode = `<SncButton label="Outlined" outlined />
<SncButton label="Text" text />
<SncButton label="Rounded" rounded />
<SncButton label="Raised" raised />
<SncButton label="Link" link />`

const iconsAndSizesCode = `<SncButton :icon="SncIconPlus" label="Создать" size="small" />
<SncButton :icon="SncIconCheck" label="Готово" icon-pos="right" />
<SncButton :icon="SncIconSearch" aria-label="Поиск" rounded />
<SncButton :icon="SncIconTrash" severity="danger" label="Удалить" badge="3" badge-severity="contrast" size="large" />`

const ptSections = [
  { name: 'root', element: 'button / custom', description: 'Корневой элемент кнопки.' },
  { name: 'loadingIcon', element: 'span (SncIcon)', description: 'Индикатор загрузки.' },
  { name: 'icon', element: 'span', description: 'Контейнер иконки.' },
  { name: 'label', element: 'span', description: 'Текст кнопки.' },
  { name: 'badge', element: 'SncBadge', description: 'Встроенный бейдж.' }
]

const cssTokens = [
  {
    name: '--snc-button-border-radius',
    defaultValue: 'var(--snc-form-field-border-radius)',
    description: 'Скругление кнопки.'
  },
  {
    name: '--snc-button-padding-x',
    defaultValue: '0.75rem',
    description: 'Горизонтальный внутренний отступ.'
  },
  {
    name: '--snc-button-padding-y',
    defaultValue: '0.5rem',
    description: 'Вертикальный внутренний отступ.'
  },
  {
    name: '--snc-button-sm-icon-only-width',
    defaultValue: '2rem',
    description: 'Ширина малой icon-only кнопки.'
  }
]
</script>

# SncButton

Кнопка действия с поддержкой ролей `severity`, вариантов оформления (`outlined`, `text`, `link`, `rounded`, `raised`), размеров, иконок, состояния `loading`, встроенного бейджа и полиморфного рендера (`as`).

## Импорт

```ts
import { SncButton } from 'ui-kit-sncard'
// или точечно
import SncButton from 'ui-kit-sncard/button'
```

## Интерактивный Playground

<SncPlayground component-name="SncButton" :controls="playgroundControls">
  <template #default="{ values }">
    <SncButton
      :label="String(values.label)"
      :severity="(values.severity || undefined) as any"
      :size="(values.size || undefined) as any"
      :outlined="Boolean(values.outlined)"
      :text="Boolean(values.text)"
      :rounded="Boolean(values.rounded)"
      :raised="Boolean(values.raised)"
      :loading="Boolean(values.loading)"
      :disabled="Boolean(values.disabled)"
    />
  </template>
</SncPlayground>

## Примеры

### Роли `severity`

<Demo title="Severity" :code="severitiesCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
    <SncButton label="Primary" />
    <SncButton label="Secondary" severity="secondary" />
    <SncButton label="Success" severity="success" />
    <SncButton label="Info" severity="info" />
    <SncButton label="Warn" severity="warn" />
    <SncButton label="Danger" severity="danger" />
    <SncButton label="Contrast" severity="contrast" />
  </div>
</Demo>

### Варианты оформления

<Demo title="Outlined, Text, Rounded, Raised, Link" :code="variantsCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
    <SncButton label="Outlined" outlined />
    <SncButton label="Text" text />
    <SncButton label="Rounded" rounded />
    <SncButton label="Raised" raised />
    <SncButton label="Link" link />
  </div>
</Demo>

### Иконки, размеры и бейдж

<Demo title="Иконки, размеры и бейдж" :code="iconsAndSizesCode">
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem">
    <SncButton :icon="SncIconPlus" label="Создать" size="small" />
    <SncButton :icon="SncIconCheck" label="Готово" icon-pos="right" />
    <SncButton :icon="SncIconSearch" aria-label="Поиск" rounded />
    <SncButton
      :icon="SncIconTrash"
      severity="danger"
      label="Удалить"
      badge="3"
      badge-severity="contrast"
      size="large"
    />
  </div>
</Demo>

## API

<ApiTable component="SncButton" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует нативный `<button>` с `type="button"` по умолчанию и `disabled`/`aria-busy` в состоянии `loading`.
- Для кнопок только с иконкой (`icon-only`) обязательно передавайте `aria-label`.
- Поддерживает `:focus-visible` кольцо фокуса на токенах `--snc-focus-ring-*`.
