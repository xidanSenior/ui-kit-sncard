<script setup lang="ts">
import { ref } from 'vue'
import {
  SncButton,
  SncCheckbox,
  SncInputGroup,
  SncInputGroupAddon,
  SncInputNumber,
  SncInputText
} from 'ui-kit-sncard'
import { SncIconSearch, SncIconUser } from 'ui-kit-sncard/icons'

const username = ref('')
const price = ref<number | null>(1500)
const domain = ref('')
const checked = ref(true)

const basicCode = `<SncInputGroup>
  <SncInputGroupAddon><SncIconUser /></SncInputGroupAddon>
  <SncInputText v-model="username" placeholder="Имя пользователя" />
</SncInputGroup>
<SncInputGroup>
  <SncInputGroupAddon>₽</SncInputGroupAddon>
  <SncInputNumber v-model="price" placeholder="Сумма" />
  <SncInputGroupAddon>.00</SncInputGroupAddon>
</SncInputGroup>`

const buttonCode = `<SncInputGroup>
  <SncInputGroupAddon>https://</SncInputGroupAddon>
  <SncInputText v-model="domain" placeholder="sncard.ru" />
  <SncButton :icon="SncIconSearch" label="Найти" />
</SncInputGroup>
<SncInputGroup>
  <SncInputGroupAddon>
    <SncCheckbox v-model="checked" binary />
  </SncInputGroupAddon>
  <SncInputText placeholder="Поле с чекбоксом" />
</SncInputGroup>`

const ptSections = [{ name: 'root', element: 'div', description: 'Корневой контейнер SncInputGroup.' }]

const addonPtSections = [
  { name: 'root', element: 'div', description: 'Контейнер SncInputGroupAddon.' }
]

const cssTokens = [
  {
    name: '--snc-inputgroup-addon-background',
    defaultValue: 'var(--snc-form-field-background)',
    description: 'Фон аддона.'
  },
  {
    name: '--snc-inputgroup-addon-border-color',
    defaultValue: 'var(--snc-form-field-border-color)',
    description: 'Цвет рамки аддона.'
  },
  {
    name: '--snc-inputgroup-addon-min-width',
    defaultValue: '2.5rem',
    description: 'Минимальная ширина аддона.'
  }
]
</script>

# SncInputGroup и SncInputGroupAddon

Композиция текстовых/числовых полей с иконками, текстовыми префиксами/суффиксами, чекбоксами и кнопками в единую строку без разрыва границ.

## Импорт

```ts
import { SncInputGroup, SncInputGroupAddon } from 'ui-kit-sncard'
// или точечно
import SncInputGroup from 'ui-kit-sncard/inputgroup'
import SncInputGroupAddon from 'ui-kit-sncard/inputgroupaddon'
```

## Примеры

### Текст, иконки и числа

<Demo title="Addons" :code="basicCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 0.75rem">
    <SncInputGroup>
      <SncInputGroupAddon><SncIconUser /></SncInputGroupAddon>
      <SncInputText v-model="username" placeholder="Имя пользователя" />
    </SncInputGroup>
    <SncInputGroup>
      <SncInputGroupAddon>₽</SncInputGroupAddon>
      <SncInputNumber v-model="price" placeholder="Сумма" />
      <SncInputGroupAddon>.00</SncInputGroupAddon>
    </SncInputGroup>
  </div>
</Demo>

### С кнопками и чекбоксом

<Demo title="With Button & Checkbox" :code="buttonCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 0.75rem">
    <SncInputGroup>
      <SncInputGroupAddon>https://</SncInputGroupAddon>
      <SncInputText v-model="domain" placeholder="sncard.ru" />
      <SncButton :icon="SncIconSearch" label="Найти" />
    </SncInputGroup>
    <SncInputGroup>
      <SncInputGroupAddon>
        <SncCheckbox v-model="checked" binary />
      </SncInputGroupAddon>
      <SncInputText placeholder="Поле с чекбоксом" />
    </SncInputGroup>
  </div>
</Demo>

## API — SncInputGroup

<ApiTable component="SncInputGroup" :pt-sections="ptSections" :css-tokens="cssTokens" />

## API — SncInputGroupAddon

<ApiTable component="SncInputGroupAddon" :pt-sections="addonPtSections" />

## Accessibility

- Активный элемент в фокусе автоматически поднимается по `z-index`, чтобы его фокусная рамка не перекрывалась соседними аддонами.
