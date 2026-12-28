<script setup lang="ts">
import { SncInlineMessage, SncMessage } from 'ui-kit-sncard'
import { SncIconInfo } from 'ui-kit-sncard/icons'

const playgroundControls = [
  {
    name: 'severity',
    label: 'Severity',
    type: 'select' as const,
    default: 'info',
    options: ['info', 'success', 'warn', 'danger', 'secondary', 'contrast']
  },
  {
    name: 'variant',
    label: 'Вариант (variant)',
    type: 'select' as const,
    default: '',
    options: ['', 'outlined', 'simple']
  },
  {
    name: 'size',
    label: 'Размер (size)',
    type: 'select' as const,
    default: '',
    options: ['', 'small', 'large']
  },
  { name: 'closable', label: 'closable', type: 'boolean' as const, default: false }
]

const severitiesCode = `<SncMessage severity="info" :icon="SncIconInfo">Информационное сообщение</SncMessage>
<SncMessage severity="success">Изменения успешно сохранены</SncMessage>
<SncMessage severity="warn">Проверьте настройки подключения</SncMessage>
<SncMessage severity="danger" closable>Ошибка валидации данных</SncMessage>`

const inlineCode = `<SncInlineMessage severity="danger">Обязательное поле</SncInlineMessage>
<SncInlineMessage severity="success">Проверено</SncInlineMessage>
<SncInlineMessage severity="warn">Истекает срок</SncInlineMessage>`

const ptSections = [
  { name: 'root', element: 'div[role="alert"]', description: 'Корневой блок сообщения.' },
  { name: 'content', element: 'div', description: 'Внутренний flex-контейнер.' },
  { name: 'icon', element: 'span', description: 'Контейнер иконки.' },
  { name: 'text', element: 'span', description: 'Текст сообщения.' },
  { name: 'closeButton', element: 'button', description: 'Кнопка закрытия.' },
  { name: 'closeIcon', element: 'svg', description: 'Иконка закрытия.' }
]

const cssTokens = [
  {
    name: '--snc-message-border-radius',
    defaultValue: 'var(--snc-content-border-radius)',
    description: 'Скругление блока сообщения.'
  },
  {
    name: '--snc-message-content-padding',
    defaultValue: '0.5rem 0.75rem',
    description: 'Внутренние отступы.'
  }
]
</script>

# SncMessage и SncInlineMessage

Встроенные уведомления и сообщения валидации с поддержкой `severity`, `variant` (`outlined`, `simple`), `size`, `closable` и автоскрытия по `life`. `SncInlineMessage` — компактная обёртка с иконкой по умолчанию.

## Импорт

```ts
import { SncMessage, SncInlineMessage } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncMessage" :controls="playgroundControls" slot-content="Текст сообщения">
  <template #default="{ values }">
    <SncMessage
      :severity="values.severity as any"
      :variant="(values.variant || undefined) as any"
      :size="(values.size || undefined) as any"
      :closable="Boolean(values.closable)"
    >
      Текст уведомления в выбранном стиле и размере.
    </SncMessage>
  </template>
</SncPlayground>

## Примеры

### Уровни важности `SncMessage`

<Demo title="Severity и закрытие (closable)" :code="severitiesCode">
  <div style="display: flex; flex-direction: column; gap: 0.65rem">
    <SncMessage severity="info" :icon="SncIconInfo">Информационное сообщение</SncMessage>
    <SncMessage severity="success">Изменения успешно сохранены</SncMessage>
    <SncMessage severity="warn">Проверьте настройки подключения</SncMessage>
    <SncMessage severity="danger" closable>Ошибка валидации данных</SncMessage>
  </div>
</Demo>

### Компактный `SncInlineMessage`

<Demo title="SncInlineMessage для форм" :code="inlineCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
    <SncInlineMessage severity="danger">Обязательное поле</SncInlineMessage>
    <SncInlineMessage severity="success">Проверено</SncInlineMessage>
    <SncInlineMessage severity="warn">Истекает срок</SncInlineMessage>
  </div>
</Demo>

## API

<ApiTable component="SncMessage" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="alert"`, `aria-live="polite"` и `aria-atomic="true"`.
- Кнопка закрытия получает локализованный `aria-label` из `SncUI` (`locale.aria.close`).
