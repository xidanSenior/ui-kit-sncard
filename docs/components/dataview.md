<script setup lang="ts">
import { ref } from 'vue'
import { SncDataView, SncSelectButton, SncTag } from 'ui-kit-sncard'

const layout = ref<'list' | 'grid'>('list')
const layoutOptions = [
  { label: 'Список', value: 'list' },
  { label: 'Сетка', value: 'grid' }
]

const products = [
  { id: 1, name: 'Терминал T1', category: 'Оборудование', price: '24 500 ₽' },
  { id: 2, name: 'Сканер S4', category: 'Оборудование', price: '8 900 ₽' },
  { id: 3, name: 'Принтер P2', category: 'Оборудование', price: '15 200 ₽' },
  { id: 4, name: 'Стойка крепления', category: 'Аксессуары', price: '3 400 ₽' }
]

const basicCode = `<SncDataView :value="products" :layout="layout" paginator :rows="2">
  <template #list="{ items }">...</template>
  <template #grid="{ items }">...</template>
</SncDataView>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер DataView.' },
  { name: 'header', element: 'div', description: 'Шапка с панелью управления.' },
  { name: 'content', element: 'div', description: 'Область списка или сетки.' }
]

const cssTokens = [
  { name: '--snc-dataview-border-color', defaultValue: 'var(--snc-content-border-color)', description: 'Цвет разделителей.' }
]
</script>

# SncDataView

Универсальный контейнер отображения коллекций в виде списка (`#list`) или сетки (`#grid`) со встроенной сортировкой и пагинацией (`SncPaginator`).

## Импорт

```ts
import { SncDataView } from 'ui-kit-sncard'
// или точечно
import SncDataView from 'ui-kit-sncard/dataview'
```

## Примеры

### Переключение Список / Сетка с пагинацией

<Demo title="List & Grid" :code="basicCode">
  <SncDataView :value="products" :layout="layout" paginator :rows="2" style="width: 100%">
    <template #header>
      <div style="display: flex; justify-content: space-between; align-items: center">
        <strong>Витрина</strong>
        <SncSelectButton v-model="layout" :options="layoutOptions" option-label="label" option-value="value" :allow-empty="false" size="small" />
      </div>
    </template>
    <template #list="{ items }">
      <div style="display: flex; flex-direction: column">
        <div v-for="item in (items as any[])" :key="item.id" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-bottom: 1px solid var(--snc-content-border-color)">
          <div>
            <div style="font-weight: 600">{{ item.name }}</div>
            <SncTag :value="item.category" severity="secondary" />
          </div>
          <strong>{{ item.price }}</strong>
        </div>
      </div>
    </template>
    <template #grid="{ items }">
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 0.75rem; padding: 0.75rem">
        <div v-for="item in (items as any[])" :key="item.id" style="padding: 1rem; border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius)">
          <div style="font-weight: 600; margin-bottom: 0.25rem">{{ item.name }}</div>
          <div style="color: var(--snc-text-muted-color); font-size: 0.875rem">{{ item.category }}</div>
          <div style="margin-top: 0.5rem; font-weight: 600">{{ item.price }}</div>
        </div>
      </div>
    </template>
  </SncDataView>
</Demo>

## API

<ApiTable component="SncDataView" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Встроенная пагинация использует `SncPaginator` с русскими `aria-label` и `aria-current="page"`.
