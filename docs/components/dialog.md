<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncDialog } from 'ui-kit-sncard'

const visible = ref(false)
const nestedVisible = ref(false)

const basicCode = `<SncButton label="Открыть диалог" @click="visible = true" />

<SncDialog v-model:visible="visible" modal header="Параметры профиля" maximizable dismissable-mask style="width: 28rem">
  <p>Содержимое модального окна с поддержкой focus-trap, перетаскивания и стека Escape.</p>
  <template #footer>
    <SncButton label="Отмена" severity="secondary" outlined @click="visible = false" />
    <SncButton label="Сохранить" @click="visible = false" />
  </template>
</SncDialog>`

const ptSections = [
  { name: 'mask', element: 'div', description: 'Затемняющая маска под диалогом.' },
  { name: 'root', element: 'div[role="dialog"]', description: 'Контейнер диалогового окна.' },
  { name: 'header', element: 'div', description: 'Шапка диалога (область перетаскивания).' },
  { name: 'title', element: 'span', description: 'Заголовок.' },
  { name: 'content', element: 'div', description: 'Прокручиваемое тело диалога.' },
  { name: 'footer', element: 'div', description: 'Нижняя секция с кнопками действий.' }
]

const cssTokens = [
  {
    name: '--snc-dialog-background',
    defaultValue: 'var(--snc-overlay-background)',
    description: 'Фон окна.'
  },
  {
    name: '--snc-dialog-border-radius',
    defaultValue: 'var(--snc-radius-xl)',
    description: 'Скругление углов.'
  }
]
</script>

# SncDialog

Модальное или немодальное диалоговое окно с поддержкой `v-model:visible`, перетаскивания (`draggable`), разворачивания (`maximizable`), стека `Escape` и удержания фокуса (`useFocusTrap`).

## Импорт

```ts
import { SncDialog } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Модальный диалог и вложенное окно (стек Escape)" :code="basicCode">
  <SncButton label="Открыть диалог" @click="visible = true" />
  <SncDialog v-model:visible="visible" modal header="Параметры профиля" maximizable dismissable-mask style="width: 28rem">
    <p style="margin: 0 0 1rem">Нажмите кнопку ниже, чтобы открыть вложенный диалог и проверить, что клавиша Esc закрывает только верхнее окно.</p>
    <SncButton label="Открыть вложенный диалог" severity="secondary" outlined size="small" @click="nestedVisible = true" />
    <template #footer>
      <SncButton label="Отмена" severity="secondary" outlined @click="visible = false" />
      <SncButton label="Сохранить" @click="visible = false" />
    </template>
  </SncDialog>
  <SncDialog v-model:visible="nestedVisible" modal header="Вложенный диалог" style="width: 22rem">
    <p style="margin: 0">Нажатие Esc закроет только это окно.</p>
    <template #footer>
      <SncButton label="Закрыть" size="small" @click="nestedVisible = false" />
    </template>
  </SncDialog>
</Demo>

## API

<ApiTable component="SncDialog" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Устанавливает `role="dialog"`, `aria-modal="true"` (в модальном режиме) и `aria-labelledby`.
- В модальном режиме удерживает `Tab`/`Shift+Tab` внутри окна и возвращает фокус на элемент-триггер после закрытия.
- `Escape` закрывает только верхний активный диалог.
