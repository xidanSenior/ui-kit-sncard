<script setup lang="ts">
import { SncButton, SncButtonGroup } from 'ui-kit-sncard'
import { SncIconCheck, SncIconSave, SncIconTrash } from 'ui-kit-sncard/icons'

const basicCode = `<SncButtonGroup>
  <SncButton label="Сохранить" :icon="SncIconSave" />
  <SncButton label="Применить" :icon="SncIconCheck" severity="secondary" />
  <SncButton label="Удалить" :icon="SncIconTrash" severity="danger" />
</SncButtonGroup>`

const ptSections = [
  { name: 'root', element: 'span[role="group"]', description: 'Корневой контейнер группы кнопок.' }
]
</script>

# SncButtonGroup

Контейнер для визуального объединения нескольких кнопок `SncButton` в единую группу без двойных границ.

## Импорт

```ts
import { SncButtonGroup } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Группа кнопок" :code="basicCode">
  <SncButtonGroup>
    <SncButton label="Сохранить" :icon="SncIconSave" />
    <SncButton label="Применить" :icon="SncIconCheck" severity="secondary" />
    <SncButton label="Удалить" :icon="SncIconTrash" severity="danger" />
  </SncButtonGroup>
</Demo>

## API

<ApiTable component="SncButtonGroup" :pt-sections="ptSections" />

## Accessibility

- Корневой элемент имеет роль `role="group"`. Для обозначения назначения группы рекомендуется добавлять `aria-label`.
