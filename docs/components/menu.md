<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncMenu } from 'ui-kit-sncard'
import { SncIconDownload, SncIconPlus, SncIconSettings, SncIconTrash } from 'ui-kit-sncard/icons'

const popupMenuRef = ref<InstanceType<typeof SncMenu> | null>(null)
const lastAction = ref('—')

const items = [
  {
    label: 'Документы',
    items: [
      { label: 'Создать', icon: SncIconPlus, command: () => (lastAction.value = 'Создать') },
      { label: 'Скачать', icon: SncIconDownload, command: () => (lastAction.value = 'Скачать') }
    ]
  },
  { separator: true },
  {
    label: 'Управление',
    items: [
      { label: 'Настройки', icon: SncIconSettings, command: () => (lastAction.value = 'Настройки') },
      { label: 'Удалить', icon: SncIconTrash, disabled: true }
    ]
  }
]

function toggleMenu(event: Event): void {
  popupMenuRef.value?.toggle(event)
}

const inlineCode = `<SncMenu :model="items" />`

const popupCode = `<SncButton label="Действия" @click="menuRef?.toggle($event)" />
<SncMenu ref="menuRef" :model="items" popup />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер меню.' },
  { name: 'list', element: 'ul', description: 'Список пунктов меню.' },
  { name: 'submenuLabel', element: 'li', description: 'Заголовок группы пунктов.' },
  { name: 'itemLink', element: 'button / a', description: 'Кликабельный элемент пункта.' }
]

const cssTokens = [
  { name: '--snc-menu-background', defaultValue: 'var(--snc-content-background)', description: 'Фон встроенного меню.' },
  { name: '--snc-menu-item-focus-background', defaultValue: 'var(--snc-content-hover-background)', description: 'Фон пункта при наведении/фокусе.' }
]
</script>

# SncMenu

Вертикальное меню в встроенном или всплывающем (`popup`) режиме с поддержкой групп, разделителей, иконок и клавиатурной навигации.

## Импорт

```ts
import { SncMenu } from 'ui-kit-sncard'
// или точечно
import SncMenu from 'ui-kit-sncard/menu'
```

## Примеры

### Встроенное меню

<Demo title="Inline" :code="inlineCode">
  <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start">
    <SncMenu :model="items" />
    <span style="font-size: 0.875rem; color: var(--snc-text-muted-color)">Последнее действие: {{ lastAction }}</span>
  </div>
</Demo>

### Всплывающее меню (`popup`)

<Demo title="Popup" :code="popupCode">
  <div>
    <SncButton label="Открыть меню" @click="toggleMenu" />
    <SncMenu ref="popupMenuRef" :model="items" popup />
  </div>
</Demo>

## API

<ApiTable component="SncMenu" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Использует `role="menu"`, `role="menuitem"`, `role="separator"`.
- Клавиатура: `ArrowDown` / `ArrowUp` / `Home` / `End` для навигации, `Escape` для закрытия popup-меню с возвратом фокуса на триггер.
