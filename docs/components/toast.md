<script setup lang="ts">
import { SncButton, SncToast, useSncToast } from 'ui-kit-sncard'

const toast = useSncToast()

function show(severity: 'info' | 'success' | 'warn' | 'danger') {
  const titles = {
    info: 'Информация',
    success: 'Успешно',
    warn: 'Предупреждение',
    danger: 'Ошибка'
  }
  toast.add({
    severity,
    summary: titles[severity],
    detail: 'Пример всплывающего уведомления SncToast.',
    life: 3000
  })
}

const basicCode = `<script setup lang="ts">
import { SncButton, SncToast, useSncToast } from 'ui-kit-sncard'

const toast = useSncToast()
const showSuccess = () =>
  toast.add({ severity: 'success', summary: 'Успешно', detail: 'Данные сохранены', life: 3000 })
<\/script>

<template>
  <SncToast />
  <SncButton label="Показать Toast" severity="success" @click="showSuccess" />
</template>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Фиксированный контейнер списка уведомлений.' },
  { name: 'message', element: 'div[role="alert"]', description: 'Карточка отдельного уведомления.' },
  { name: 'messageContent', element: 'div', description: 'Внутренний flex-контейнер.' },
  { name: 'summary', element: 'span', description: 'Заголовок уведомления.' },
  { name: 'detail', element: 'div', description: 'Подробный текст.' },
  { name: 'closeButton', element: 'button', description: 'Кнопка закрытия.' }
]

const cssTokens = [
  { name: '--snc-toast-width', defaultValue: '25rem', description: 'Ширина контейнера уведомлений.' },
  {
    name: '--snc-toast-border-radius',
    defaultValue: 'var(--snc-content-border-radius)',
    description: 'Скругление карточки.'
  }
]
</script>

# SncToast

Система всплывающих уведомлений, управляемая через `SncToastService` и composable `useSncToast()`.

## Подключение

```ts
import { SncToastService } from 'ui-kit-sncard'

app.use(SncToastService)
```

## Примеры

<Demo title="Вызов уведомлений через useSncToast()" :code="basicCode">
  <SncToast />
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
    <SncButton label="Success" severity="success" @click="show('success')" />
    <SncButton label="Info" severity="info" @click="show('info')" />
    <SncButton label="Warn" severity="warn" @click="show('warn')" />
    <SncButton label="Danger" severity="danger" @click="show('danger')" />
    <SncButton label="Очистить всё" severity="secondary" outlined @click="toast.removeAllGroups()" />
  </div>
</Demo>

## API

<ApiTable component="SncToast" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Каждое уведомление имеет `role="alert"`, `aria-live="assertive"` и `aria-atomic="true"`.
- Кнопка закрытия получает локализованный `aria-label` из `SncUI`.
