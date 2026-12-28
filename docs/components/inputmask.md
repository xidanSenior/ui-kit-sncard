<script setup lang="ts">
import { ref } from 'vue'
import { SncInputMask } from 'ui-kit-sncard'

const playgroundVal = ref('')
const phoneVal = ref('')
const dateVal = ref('')
const codeVal = ref('')

const playgroundControls = [
  { name: 'mask', label: 'mask', type: 'text' as const, default: '+7 (999) 999-99-99' },
  { name: 'slotChar', label: 'slotChar', type: 'text' as const, default: '_' },
  { name: 'autoClear', label: 'autoClear', type: 'boolean' as const, default: true },
  { name: 'unmask', label: 'unmask', type: 'boolean' as const, default: false },
  { name: 'invalid', label: 'invalid', type: 'boolean' as const, default: false },
  { name: 'disabled', label: 'disabled', type: 'boolean' as const, default: false }
]

const basicCode = `<SncInputMask v-model="phone" mask="+7 (999) 999-99-99" placeholder="+7 (___) ___-__-__" />
<SncInputMask v-model="date" mask="99.99.9999" slot-char="дд.мм.гггг" placeholder="ДД.ММ.ГГГГ" />
<SncInputMask v-model="code" mask="aa-9999" unmask placeholder="AB-1234" />`

const ptSections = [{ name: 'root', element: 'input', description: 'Корневой элемент input.' }]

const cssTokens = [
  {
    name: '--snc-inputtext-border-color',
    defaultValue: 'var(--snc-form-field-border-color)',
    description: 'Наследует токены SncInputText.'
  }
]
</script>

# SncInputMask

Поле ввода по заданному шаблону маски. Поддерживает символы `9` (цифра), `a` (буква), `*` (буква или цифра) и `?` (начало необязательной части).

## Импорт

```ts
import { SncInputMask } from 'ui-kit-sncard'
// или точечно
import SncInputMask from 'ui-kit-sncard/inputmask'
```

## Интерактивный Playground

<SncPlayground component-name="SncInputMask" :controls="playgroundControls">
  <template #default="{ values }">
    <SncInputMask v-model="playgroundVal" :mask="String(values.mask)" :slot-char="String(values.slotChar || '_')" :auto-clear="Boolean(values.autoClear)" :unmask="Boolean(values.unmask)" :invalid="Boolean(values.invalid)" :disabled="Boolean(values.disabled)" />
  </template>
</SncPlayground>

## Примеры

### Телефон, дата и код (с `unmask`)

<Demo title="Masks" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center">
    <SncInputMask v-model="phoneVal" mask="+7 (999) 999-99-99" placeholder="+7 (___) ___-__-__" />
    <SncInputMask v-model="dateVal" mask="99.99.9999" placeholder="ДД.ММ.ГГГГ" />
    <SncInputMask v-model="codeVal" mask="aa-9999" unmask placeholder="AB-1234" />
  </div>
</Demo>

## API

<ApiTable component="SncInputMask" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Поддерживает ввод, вставку (`Ctrl+V`), удаление (`Backspace`/`Delete`) и выделение диапазонов.
- При `invalid` устанавливает `aria-invalid="true"`.
