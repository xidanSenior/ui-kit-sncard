<script setup lang="ts">
import { ref } from 'vue'
import { SncTab, SncTabList, SncTabPanel, SncTabPanels, SncTabs } from 'ui-kit-sncard'

const playgroundTab = ref('0')
const scrollTab = ref('0')
const manyTabs = Array.from({ length: 12 }, (_, i) => ({
  value: String(i),
  title: `Раздел ${i + 1}`,
  content: `Содержимое раздела ${i + 1}`
}))

const playgroundControls = [
  { name: 'scrollable', label: 'scrollable', type: 'boolean' as const, default: false },
  { name: 'lazy', label: 'lazy', type: 'boolean' as const, default: false },
  { name: 'selectOnFocus', label: 'selectOnFocus', type: 'boolean' as const, default: false }
]

const basicCode = `<SncTabs v-model:value="active">
  <SncTabList>
    <SncTab value="0">Общие</SncTab>
    <SncTab value="1">Безопасность</SncTab>
    <SncTab value="2" disabled>Архив</SncTab>
  </SncTabList>
  <SncTabPanels>
    <SncTabPanel value="0">Основные параметры профиля.</SncTabPanel>
    <SncTabPanel value="1">Настройки двухфакторной аутентификации.</SncTabPanel>
    <SncTabPanel value="2">Недоступно.</SncTabPanel>
  </SncTabPanels>
</SncTabs>`

const scrollableCode = `<SncTabs v-model:value="scrollTab" scrollable>
  <SncTabList>
    <SncTab v-for="t in manyTabs" :key="t.value" :value="t.value">{{ t.title }}</SncTab>
  </SncTabList>
  <SncTabPanels>
    <SncTabPanel v-for="t in manyTabs" :key="t.value" :value="t.value">{{ t.content }}</SncTabPanel>
  </SncTabPanels>
</SncTabs>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер вкладок.' },
  { name: 'tabList', element: 'div', description: 'Список вкладок (в SncTabList).' },
  { name: 'activeBar', element: 'span', description: 'Полоса индикатора активной вкладки.' }
]

const cssTokens = [
  { name: '--snc-tabs-tab-active-color', defaultValue: 'var(--snc-primary-color)', description: 'Цвет текста активной вкладки.' },
  { name: '--snc-tabs-active-bar-background', defaultValue: 'var(--snc-primary-color)', description: 'Цвет активной полосы под вкладкой.' }
]
</script>

# SncTabs

Композиционная система вкладок (`SncTabs`, `SncTabList`, `SncTab`, `SncTabPanels`, `SncTabPanel`) с поддержкой `scrollable`, ленивого рендера (`lazy`) и полной клавиатурной навигацией.

## Импорт

```ts
import { SncTabs, SncTabList, SncTab, SncTabPanels, SncTabPanel } from 'ui-kit-sncard'
```

## Интерактивный Playground

<SncPlayground component-name="SncTabs" :controls="playgroundControls">
  <template #default="{ values }">
    <SncTabs v-model:value="playgroundTab" :scrollable="Boolean(values.scrollable)" :lazy="Boolean(values.lazy)" :select-on-focus="Boolean(values.selectOnFocus)" style="width: 100%">
      <SncTabList>
        <SncTab value="0">Общие</SncTab>
        <SncTab value="1">Безопасность</SncTab>
        <SncTab value="2">Уведомления</SncTab>
        <SncTab value="3" disabled>Архив</SncTab>
      </SncTabList>
      <SncTabPanels>
        <SncTabPanel value="0">Основные параметры и реквизиты организации.</SncTabPanel>
        <SncTabPanel value="1">Политика паролей и активные сессии.</SncTabPanel>
        <SncTabPanel value="2">Каналы доставки уведомлений и расписание.</SncTabPanel>
        <SncTabPanel value="3">Архивные записи.</SncTabPanel>
      </SncTabPanels>
    </SncTabs>
  </template>
</SncPlayground>

## Примеры

### Базовые вкладки

<Demo title="Basic" :code="basicCode">
  <SncTabs v-model:value="playgroundTab" style="width: 100%">
    <SncTabList>
      <SncTab value="0">Общие</SncTab>
      <SncTab value="1">Безопасность</SncTab>
      <SncTab value="2" disabled>Архив</SncTab>
    </SncTabList>
    <SncTabPanels>
      <SncTabPanel value="0">Основные параметры профиля.</SncTabPanel>
      <SncTabPanel value="1">Настройки двухфакторной аутентификации.</SncTabPanel>
      <SncTabPanel value="2">Недоступно.</SncTabPanel>
    </SncTabPanels>
  </SncTabs>
</Demo>

### Прокручиваемые вкладки (`scrollable`)

<Demo title="Scrollable" :code="scrollableCode">
  <SncTabs v-model:value="scrollTab" scrollable style="width: 100%">
    <SncTabList>
      <SncTab v-for="t in manyTabs" :key="t.value" :value="t.value">{{ t.title }}</SncTab>
    </SncTabList>
    <SncTabPanels>
      <SncTabPanel v-for="t in manyTabs" :key="t.value" :value="t.value">{{ t.content }}</SncTabPanel>
    </SncTabPanels>
  </SncTabs>
</Demo>

## API

<ApiTable component="SncTabs" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Список вкладок использует `role="tablist"`, вкладки — `role="tab"` (`aria-selected`, `aria-controls`), панели — `role="tabpanel"` (`aria-labelledby`).
- Клавиатура: `ArrowLeft` / `ArrowRight` — переход между вкладками, `Home` / `End` — к первой и последней активной вкладке.
