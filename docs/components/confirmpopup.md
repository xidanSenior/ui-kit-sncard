<script setup lang="ts">
import { SncButton, SncConfirmPopup, useSncConfirm, useSncToast } from 'ui-kit-sncard'
import { SncIconAlertCircle } from 'ui-kit-sncard/icons'

const confirm = useSncConfirm()
const toast = useSncToast()

function askPopup(event: MouseEvent) {
  confirm.require({
    target: event.currentTarget,
    message: 'Подтвердить действие для этой строки?',
    icon: SncIconAlertCircle,
    acceptProps: { label: 'Подтвердить', severity: 'danger' },
    rejectProps: { label: 'Отмена', severity: 'secondary', outlined: true },
    accept: () => {
      toast.add({ severity: 'success', summary: 'Подтверждено', life: 2500 })
    }
  })
}

const basicCode = `const confirm = useSncConfirm()

const onDelete = (event: MouseEvent) => {
  confirm.require({
    target: event.currentTarget,
    message: 'Подтвердить действие?',
    accept: () => { /* ... */ }
  })
}`

const ptSections = [
  { name: 'root', element: 'div[role="alertdialog"]', description: 'Плавающий контейнер попапа.' },
  { name: 'arrow', element: 'div', description: 'Стрелка-указатель на триггер.' },
  { name: 'content', element: 'div', description: 'Область иконки и сообщения.' },
  { name: 'footer', element: 'div', description: 'Область кнопок.' }
]

const cssTokens = [
  {
    name: '--snc-confirmpopup-background',
    defaultValue: 'var(--snc-overlay-background)',
    description: 'Фон попапа.'
  },
  {
    name: '--snc-confirmpopup-arrow-offset',
    defaultValue: '1.25rem',
    description: 'Смещение стрелки.'
  }
]
</script>

# SncConfirmPopup

Компактный всплывающий диалог подтверждения, привязанный к элементу-триггеру (`target`) на базе `@floating-ui/dom`.

## Импорт

```ts
import { SncConfirmPopup, useSncConfirm } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Подтверждение рядом с кнопкой" :code="basicCode">
  <SncConfirmPopup />
  <SncButton label="Удалить элемент" severity="danger" outlined @click="askPopup" />
</Demo>

## API

<ApiTable component="SncConfirmPopup" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="alertdialog"`, закрывается кликом снаружи и по клавише `Escape`.
