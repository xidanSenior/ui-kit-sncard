<script setup lang="ts">
import { ref } from 'vue'
import { SncIconField, SncInputIcon, SncInputText } from 'ui-kit-sncard'
import { SncIconSearch, SncIconSpinner, SncIconUser } from 'ui-kit-sncard/icons'

const searchVal = ref('')
const loadingVal = ref('')

const basicCode = `<SncIconField>
  <SncInputIcon :icon="SncIconSearch" />
  <SncInputText v-model="search" placeholder="Поиск..." />
</SncIconField>
<SncIconField>
  <SncInputText v-model="query" placeholder="Загрузка..." />
  <SncInputIcon :icon="SncIconSpinner" spin />
</SncIconField>`

const bothCode = `<SncIconField>
  <SncInputIcon :icon="SncIconUser" />
  <SncInputText placeholder="Логин" fluid />
  <SncInputIcon :icon="SncIconSearch" />
</SncIconField>`

const ptSections = [{ name: 'root', element: 'div', description: 'Контейнер SncIconField.' }]

const iconPtSections = [{ name: 'root', element: 'span', description: 'Контейнер SncInputIcon.' }]

const cssTokens = [
  {
    name: '--snc-iconfield-icon-color',
    defaultValue: 'var(--snc-form-field-placeholder-color)',
    description: 'Цвет иконки внутри поля.'
  }
]
</script>

# SncIconField и SncInputIcon

Обёртка для размещения иконок слева и/или справа внутри поля ввода с автоматическим расчётом внутренних отступов поля.

## Импорт

```ts
import { SncIconField, SncInputIcon } from 'ui-kit-sncard'
// или точечно
import SncIconField from 'ui-kit-sncard/iconfield'
import SncInputIcon from 'ui-kit-sncard/inputicon'
```

## Примеры

### Иконка слева и справа (со спиннером)

<Demo title="Left & Right Icons" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
    <SncIconField>
      <SncInputIcon :icon="SncIconSearch" />
      <SncInputText v-model="searchVal" placeholder="Поиск..." />
    </SncIconField>
    <SncIconField>
      <SncInputText v-model="loadingVal" placeholder="Загрузка..." />
      <SncInputIcon :icon="SncIconSpinner" spin />
    </SncIconField>
  </div>
</Demo>

### Иконки с обеих сторон (`fluid`)

<Demo title="Both Sides" :code="bothCode">
  <div style="max-width: 22rem">
    <SncIconField>
      <SncInputIcon :icon="SncIconUser" />
      <SncInputText placeholder="Логин" fluid />
      <SncInputIcon :icon="SncIconSearch" />
    </SncIconField>
  </div>
</Demo>

## API — SncIconField

<ApiTable component="SncIconField" :pt-sections="ptSections" :css-tokens="cssTokens" />

## API — SncInputIcon

<ApiTable component="SncInputIcon" :pt-sections="iconPtSections" />

## Accessibility

- Декоративные иконки внутри `SncInputIcon` не перехватывают клики (`pointer-events: none`), позволяя свободно фокусироваться на поле.
