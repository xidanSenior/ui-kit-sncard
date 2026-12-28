<script setup lang="ts">
import { ref } from 'vue'
import { SncAutoComplete } from 'ui-kit-sncard'

const allCountries = [
  { name: 'Россия', code: 'RU' },
  { name: 'Беларусь', code: 'BY' },
  { name: 'Казахстан', code: 'KZ' },
  { name: 'Армения', code: 'AM' },
  { name: 'Узбекистан', code: 'UZ' }
]

const selectedCountry = ref<{ name: string; code: string } | null>(null)
const suggestions = ref<Array<{ name: string; code: string }>>([])

const selectedTags = ref<string[]>(['Vue 3'])
const tagSuggestions = ref<string[]>([])
const allTags = ['Vue 3', 'TypeScript', 'Vite', 'Vitest', 'Floating UI', 'date-fns']

function searchCountries(event: { query: string }) {
  const q = event.query.trim().toLowerCase()
  suggestions.value = q
    ? allCountries.filter((c) => c.name.toLowerCase().includes(q))
    : [...allCountries]
}

function searchTags(event: { query: string }) {
  const q = event.query.trim().toLowerCase()
  tagSuggestions.value = q
    ? allTags.filter((t) => t.toLowerCase().includes(q))
    : [...allTags]
}

const dropdownCode = `<SncAutoComplete v-model="country" :suggestions="suggestions" option-label="name" dropdown force-selection placeholder="Начните ввод..." @complete="searchCountries" />`

const multipleCode = `<SncAutoComplete v-model="tags" :suggestions="tagSuggestions" multiple dropdown placeholder="Добавить тег..." @complete="searchTags" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер.' },
  { name: 'input', element: 'input', description: 'Поле ввода в одиночном режиме.' },
  { name: 'inputMultiple', element: 'ul', description: 'Контейнер чипов и ввода в multiple-режиме.' },
  { name: 'dropdown', element: 'button', description: 'Кнопка раскрытия подсказок.' },
  { name: 'overlay', element: 'div', description: 'Выпадающая панель подсказок.' }
]

const cssTokens = [
  {
    name: '--snc-autocomplete-dropdown-width',
    defaultValue: '2.5rem',
    description: 'Ширина кнопки раскрытия.'
  }
]
</script>

# SncAutoComplete

Поле ввода с автодополнением, debounce-запросом `@complete`, опциональной кнопкой `dropdown`, режимом `forceSelection` и множественным выбором в виде чипов (`multiple`).

## Импорт

```ts
import { SncAutoComplete } from 'ui-kit-sncard'
// или точечно
import SncAutoComplete from 'ui-kit-sncard/autocomplete'
```

## Примеры

### С кнопкой раскрытия и `forceSelection`

<Demo title="Dropdown & ForceSelection" :code="dropdownCode">
  <SncAutoComplete v-model="selectedCountry" :suggestions="suggestions" option-label="name" dropdown force-selection show-clear placeholder="Выберите страну..." @complete="searchCountries" />
</Demo>

### Множественный выбор (`multiple`)

<Demo title="Multiple Chips" :code="multipleCode">
  <SncAutoComplete v-model="selectedTags" :suggestions="tagSuggestions" multiple dropdown placeholder="Добавить тег..." @complete="searchTags" />
</Demo>

## API

<ApiTable component="SncAutoComplete" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Поле ввода использует `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` и `aria-controls`.
- В режиме `multiple` нажатие `Backspace` при пустом вводе удаляет последний выбранный чип.
