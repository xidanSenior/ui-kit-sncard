<script setup lang="ts">
import { ref } from 'vue'
import { SncFloatLabel, SncInputNumber, SncInputText, SncPassword, SncTextarea } from 'ui-kit-sncard'

const overVal = ref('')
const inVal = ref('')
const onVal = ref('')
const numVal = ref<number | null>(null)
const pwdVal = ref('')
const areaVal = ref('')

const variantsCode = `<SncFloatLabel>
  <SncInputText id="fl-over" v-model="overVal" />
  <label for="fl-over">Вариант over (по умолчанию)</label>
</SncFloatLabel>
<SncFloatLabel variant="in">
  <SncInputText id="fl-in" v-model="inVal" />
  <label for="fl-in">Вариант in</label>
</SncFloatLabel>
<SncFloatLabel variant="on">
  <SncInputText id="fl-on" v-model="onVal" />
  <label for="fl-on">Вариант on</label>
</SncFloatLabel>`

const controlsCode = `<SncFloatLabel variant="on">
  <SncInputNumber v-model="numVal" input-id="fl-num" />
  <label for="fl-num">Сумма</label>
</SncFloatLabel>
<SncFloatLabel variant="on">
  <SncPassword v-model="pwdVal" input-id="fl-pwd" toggle-mask :feedback="false" />
  <label for="fl-pwd">Пароль</label>
</SncFloatLabel>
<SncFloatLabel variant="on">
  <SncTextarea id="fl-area" v-model="areaVal" rows="2" />
  <label for="fl-area">Комментарий</label>
</SncFloatLabel>`

const ptSections = [
  { name: 'root', element: 'span', description: 'Контейнер обёртки плавающей подписи.' }
]

const cssTokens = [
  {
    name: '--snc-floatlabel-color',
    defaultValue: 'var(--snc-form-field-placeholder-color)',
    description: 'Цвет подписи в неактивном состоянии.'
  },
  {
    name: '--snc-floatlabel-focus-color',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Цвет подписи при фокусе на поле.'
  },
  {
    name: '--snc-floatlabel-over-active-top',
    defaultValue: '-1.25rem',
    description: 'Смещение подписи сверху в варианте over.'
  },
  {
    name: '--snc-floatlabel-active-font-size',
    defaultValue: '0.75rem',
    description: 'Размер шрифта активной подписи.'
  }
]
</script>

# SncFloatLabel

Обёртка для плавающей подписи `<label>` над полем ввода (`over`), внутри верхней части (`in`) или прямо на верхней границе (`on`). Автоматически реагирует на фокус и заполненность любого поля `Snc*`.

## Импорт

```ts
import { SncFloatLabel } from 'ui-kit-sncard'
// или точечно
import SncFloatLabel from 'ui-kit-sncard/floatlabel'
```

## Примеры

### Варианты: `over`, `in`, `on`

<Demo title="Variants" :code="variantsCode">
  <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 1.5rem; padding-top: 1rem">
    <SncFloatLabel>
      <SncInputText id="fl-over" v-model="overVal" />
      <label for="fl-over">Вариант over</label>
    </SncFloatLabel>
    <SncFloatLabel variant="in">
      <SncInputText id="fl-in" v-model="inVal" />
      <label for="fl-in">Вариант in</label>
    </SncFloatLabel>
    <SncFloatLabel variant="on">
      <SncInputText id="fl-on" v-model="onVal" />
      <label for="fl-on">Вариант on</label>
    </SncFloatLabel>
  </div>
</Demo>

### Совместимость с разными полями ввода

<Demo title="With Multiple Controls" :code="controlsCode">
  <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 1rem; padding-top: 0.5rem">
    <SncFloatLabel variant="on">
      <SncInputNumber v-model="numVal" input-id="fl-num" />
      <label for="fl-num">Сумма</label>
    </SncFloatLabel>
    <SncFloatLabel variant="on">
      <SncPassword v-model="pwdVal" input-id="fl-pwd" toggle-mask :feedback="false" />
      <label for="fl-pwd">Пароль</label>
    </SncFloatLabel>
    <SncFloatLabel variant="on">
      <SncTextarea id="fl-area" v-model="areaVal" rows="2" />
      <label for="fl-area">Комментарий</label>
    </SncFloatLabel>
  </div>
</Demo>

## API

<ApiTable component="SncFloatLabel" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Всегда связывайте `<label for="...">` с `id` (или `input-id` у составных полей), чтобы клик по подписи переводил фокус в поле и скринридер корректно объявлял название поля.
