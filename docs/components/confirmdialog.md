<script setup lang="ts">
import { SncButton, SncConfirmDialog, useSncConfirm, useSncToast } from 'ui-kit-sncard'
import { SncIconAlertTriangle } from 'ui-kit-sncard/icons'

const confirm = useSncConfirm()
const toast = useSncToast()

function askDelete() {
  confirm.require({
    header: 'Подтверждение удаления',
    message: 'Удалить выбранную запись без возможности восстановления?',
    icon: SncIconAlertTriangle,
    acceptProps: { label: 'Удалить', severity: 'danger' },
    rejectProps: { label: 'Отмена', severity: 'secondary', outlined: true },
    accept: () => {
      toast.add({ severity: 'success', summary: 'Удалено', detail: 'Запись удалена', life: 2500 })
    },
    reject: () => {
      toast.add({ severity: 'info', summary: 'Отменено', detail: 'Действие отменено', life: 2500 })
    }
  })
}

const basicCode = `const confirm = useSncConfirm()

confirm.require({
  header: 'Подтверждение удаления',
  message: 'Удалить выбранную запись?',
  icon: SncIconAlertTriangle,
  acceptProps: { label: 'Удалить', severity: 'danger' },
  rejectProps: { label: 'Отмена', severity: 'secondary', outlined: true },
  accept: () => { /* ... */ },
  reject: () => { /* ... */ }
})`

const ptSections = [
  { name: 'root', element: 'SncDialog', description: 'Базовый диалог.' },
  { name: 'icon', element: 'span', description: 'Контейнер иконки.' },
  { name: 'message', element: 'span', description: 'Текст подтверждения.' },
  { name: 'rejectButton', element: 'SncButton', description: 'Кнопка отклонения.' },
  { name: 'acceptButton', element: 'SncButton', description: 'Кнопка подтверждения.' }
]
</script>

# SncConfirmDialog

Модальный диалог подтверждения действий, управляемый через `SncConfirmService` и `useSncConfirm()`.

## Подключение

```ts
import { SncConfirmService } from 'ui-kit-sncard'

app.use(SncConfirmService)
```

## Примеры

<Demo title="Подтверждение опасного действия" :code="basicCode">
  <SncConfirmDialog />
  <SncButton label="Удалить запись" severity="danger" @click="askDelete" />
</Demo>

## API

<ApiTable component="SncConfirmDialog" :pt-sections="ptSections" />

## Accessibility

- Основан на `SncDialog` (`role="dialog"`, `aria-modal="true"`, удержание фокуса и закрытие по `Escape`).
- Тексты кнопок по умолчанию берутся из локали `SncUI` (`Да` / `Нет`).
