<script setup lang="ts">
import { ref } from 'vue'
import {
  SncAccordion,
  SncAccordionContent,
  SncAccordionHeader,
  SncAccordionPanel
} from 'ui-kit-sncard'

const singleVal = ref<string | null>('0')
const multiVal = ref<string[]>(['0', '1'])

const playgroundControls = [
  { name: 'lazy', label: 'lazy', type: 'boolean' as const, default: false }
]

const singleCode = `<SncAccordion v-model:value="active">
  <SncAccordionPanel value="0">
    <SncAccordionHeader>Раздел I</SncAccordionHeader>
    <SncAccordionContent>Описание первого раздела.</SncAccordionContent>
  </SncAccordionPanel>
  <SncAccordionPanel value="1">
    <SncAccordionHeader>Раздел II</SncAccordionHeader>
    <SncAccordionContent>Описание второго раздела.</SncAccordionContent>
  </SncAccordionPanel>
</SncAccordion>`

const multipleCode = `<SncAccordion v-model:value="multiVal" multiple>
  <SncAccordionPanel value="0">
    <SncAccordionHeader>Доставка</SncAccordionHeader>
    <SncAccordionContent>Условия доставки заказов.</SncAccordionContent>
  </SncAccordionPanel>
  <SncAccordionPanel value="1">
    <SncAccordionHeader>Оплата</SncAccordionHeader>
    <SncAccordionContent>Способы оплаты и закрывающие документы.</SncAccordionContent>
  </SncAccordionPanel>
</SncAccordion>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер аккордеона.' }
]

const cssTokens = [
  { name: '--snc-accordion-panel-border-color', defaultValue: 'var(--snc-content-border-color)', description: 'Цвет разделителя панелей.' },
  { name: '--snc-accordion-header-padding', defaultValue: '1rem 1.125rem', description: 'Внутренние отступы заголовка.' }
]
</script>

# SncAccordion

Группирует сворачиваемые секции контента (`SncAccordion`, `SncAccordionPanel`, `SncAccordionHeader`, `SncAccordionContent` и совместимая обёртка `SncAccordionTab`).

## Импорт

```ts
import {
  SncAccordion,
  SncAccordionPanel,
  SncAccordionHeader,
  SncAccordionContent
} from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncAccordion" :controls="playgroundControls">
  <template #default="{ values }">
    <SncAccordion v-model:value="singleVal" :lazy="Boolean(values.lazy)" style="width: 100%">
      <SncAccordionPanel value="0">
        <SncAccordionHeader>Общие сведения</SncAccordionHeader>
        <SncAccordionContent>Подробная информация о продукте и поддерживаемых сценариях.</SncAccordionContent>
      </SncAccordionPanel>
      <SncAccordionPanel value="1">
        <SncAccordionHeader>Требования к окружению</SncAccordionHeader>
        <SncAccordionContent>Vue 3.5+, TypeScript 5.8+, современные браузеры с поддержкой CSS Cascade Layers.</SncAccordionContent>
      </SncAccordionPanel>
      <SncAccordionPanel value="2" disabled>
        <SncAccordionHeader>Отключённый раздел</SncAccordionHeader>
        <SncAccordionContent>Недоступно для раскрытия.</SncAccordionContent>
      </SncAccordionPanel>
    </SncAccordion>
  </template>
</SncPlayground>

## Примеры

### Одиночное раскрытие

<Demo title="Single" :code="singleCode">
  <SncAccordion v-model:value="singleVal" style="width: 100%">
    <SncAccordionPanel value="0">
      <SncAccordionHeader>Раздел I</SncAccordionHeader>
      <SncAccordionContent>Описание первого раздела.</SncAccordionContent>
    </SncAccordionPanel>
    <SncAccordionPanel value="1">
      <SncAccordionHeader>Раздел II</SncAccordionHeader>
      <SncAccordionContent>Описание второго раздела.</SncAccordionContent>
    </SncAccordionPanel>
  </SncAccordion>
</Demo>

### Множественное раскрытие (`multiple`)

<Demo title="Multiple" :code="multipleCode">
  <SncAccordion v-model:value="multiVal" multiple style="width: 100%">
    <SncAccordionPanel value="0">
      <SncAccordionHeader>Доставка</SncAccordionHeader>
      <SncAccordionContent>Условия доставки заказов.</SncAccordionContent>
    </SncAccordionPanel>
    <SncAccordionPanel value="1">
      <SncAccordionHeader>Оплата</SncAccordionHeader>
      <SncAccordionContent>Способы оплаты и закрывающие документы.</SncAccordionContent>
    </SncAccordionPanel>
  </SncAccordion>
</Demo>

## API

<ApiTable component="SncAccordion" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Заголовки рендерятся как `<button>` с `aria-expanded` и `aria-controls`; контент — с `role="region"` и `aria-labelledby`.
- Клавиатура: `ArrowDown` / `ArrowUp` / `Home` / `End` для перемещения между заголовками.
