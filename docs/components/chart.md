<script setup lang="ts">
import { ref } from 'vue'
import { SncChart, type SncChartType } from 'ui-kit-sncard'

const chartType = ref<SncChartType>('bar')

const barData = {
  labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'],
  datasets: [
    {
      label: 'Выручка (тыс. ₽)',
      data: [120, 190, 150, 240, 210, 290],
      backgroundColor: 'rgba(16, 185, 129, 0.7)',
      borderColor: '#10b981',
      borderWidth: 1
    }
  ]
}

const doughnutData = {
  labels: ['Онлайн', 'Терминалы', 'Мобильное приложение'],
  datasets: [
    {
      data: [54, 31, 15],
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b']
    }
  ]
}

const commonOptions = {
  responsive: true,
  maintainAspectRatio: false
}

const playgroundControls = [
  {
    name: 'type',
    label: 'Тип (type)',
    type: 'select' as const,
    default: 'bar',
    options: ['bar', 'line', 'radar']
  }
]

const basicCode = `<SncChart type="bar" :data="barData" :options="commonOptions" style="height: 260px" />
<SncChart type="doughnut" :data="doughnutData" :options="commonOptions" style="height: 260px" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер графика.' },
  { name: 'canvas', element: 'canvas[role="img"]', description: 'Холст Chart.js.' }
]
</script>

# SncChart

Тонкая обёртка над `chart.js` v4 с ленивым динамическим подключением (`chart.js/auto`), реактивным обновлением данных и PassThrough (`pt`).

> **Опциональная зависимость:** `chart.js` указан в `peerDependencies` с `optional: true`. Если ваш проект использует `SncChart`, установите пакет отдельно:
>
> ```bash
> bun add chart.js
> ```
>
> Проекты, которые не импортируют `SncChart`, не включают `chart.js` в бандл.

## Импорт

```ts
import { SncChart } from 'ui-kit-sncard'
// или точечно
import SncChart from 'ui-kit-sncard/chart'
```

## Интерактивный Playground

<SncPlayground component-name="SncChart" :controls="playgroundControls">
  <template #default="{ values }">
    <div style="width: 100%; height: 240px">
      <SncChart :type="(values.type as any) || chartType" :data="barData" :options="commonOptions" />
    </div>
  </template>
</SncPlayground>

## Примеры

### Столбчатая и кольцевая диаграммы

<Demo title="Bar & Doughnut" :code="basicCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; width: 100%">
    <div style="height: 240px">
      <SncChart type="bar" :data="barData" :options="commonOptions" />
    </div>
    <div style="height: 240px">
      <SncChart type="doughnut" :data="doughnutData" :options="commonOptions" />
    </div>
  </div>
</Demo>

## Тёмная тема (`useSncChartTheme`)

Chart.js рисует на `<canvas>` и не подхватывает CSS-переменные автоматически. Для синхронизации цветов легенды, осей и сетки с темой Aura (включая динамическое переключение `.snc-dark` / `data-snc-theme="dark"`) используйте composable `useSncChartTheme()`:

```ts
import { computed } from 'vue'
import { SncChart, useSncChartTheme } from 'ui-kit-sncard'

const { options: themeOptions } = useSncChartTheme()
const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  ...themeOptions.value
}))
```

## API

<ApiTable component="SncChart" :pt-sections="ptSections" />

## Accessibility

- Элемент `<canvas>` имеет `role="img"`. Для передачи текстового описания скринридерам используйте `canvas-props` (например, `:canvas-props="{ 'aria-label': 'Динамика продаж' }"` или `:pt="{ canvas: { 'aria-label': '...' } }"`).
