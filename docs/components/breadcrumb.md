<script setup lang="ts">
import { SncBreadcrumb } from 'ui-kit-sncard'
import { SncIconHome } from 'ui-kit-sncard/icons'

const home = { icon: SncIconHome, url: '#home' }
const items = [
  { label: 'Каталог', url: '#catalog' },
  { label: 'Оборудование', url: '#equipment' },
  { label: 'Терминалы' }
]

const basicCode = `<SncBreadcrumb :home="home" :model="items" />`

const customSepCode = `<SncBreadcrumb :home="home" :model="items">
  <template #separator>/</template>
</SncBreadcrumb>`

const ptSections = [
  { name: 'root', element: 'nav', description: 'Контейнер навигационной цепочки.' },
  { name: 'list', element: 'ol', description: 'Упорядоченный список пунктов.' },
  { name: 'separator', element: 'li', description: 'Разделитель между пунктами.' }
]

const cssTokens = [
  { name: '--snc-breadcrumb-item-color', defaultValue: 'var(--snc-text-muted-color)', description: 'Цвет ссылок цепочки.' },
  { name: '--snc-breadcrumb-separator-color', defaultValue: 'var(--snc-text-muted-color)', description: 'Цвет разделителя.' }
]
</script>

# SncBreadcrumb

Навигационная цепочка («хлебные крошки») с поддержкой корневого элемента `home`, кастомного слота `#item` и `#separator`.

## Импорт

```ts
import { SncBreadcrumb } from 'ui-kit-sncard'
// или точечно
import SncBreadcrumb from 'ui-kit-sncard/breadcrumb'
```

## Примеры

### Базовая цепочка

<Demo title="Basic" :code="basicCode">
  <SncBreadcrumb :home="home" :model="items" />
</Demo>

### Кастомный разделитель (`#separator`)

<Demo title="Custom Separator" :code="customSepCode">
  <SncBreadcrumb :home="home" :model="items">
    <template #separator>/</template>
  </SncBreadcrumb>
</Demo>

## API

<ApiTable component="SncBreadcrumb" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Оборачивается в `<nav aria-label="Навигация">` и семантический `<ol>`; последний элемент получает `aria-current="page"`.
