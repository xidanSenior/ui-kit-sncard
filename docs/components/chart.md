<script setup lang="ts">
import { computed, ref } from 'vue'
import { SncChart, useSncChartTheme, type SncChartType } from 'ui-kit-sncard'

const chartType = ref<SncChartType>('bar')
const { tokens } = useSncChartTheme()

const labels = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн']
const valuesData = [120, 190, 150, 240, 210, 290]

function getPlaygroundData(type: SncChartType) {
  if (type === 'line') {
    return {
      labels,
      datasets: [
        {
          label: 'Выручка (тыс. ₽)',
          data: valuesData,
          backgroundColor: 'rgba(16, 185, 129, 0.18)',
          borderColor: '#10b981',
          borderWidth: 2,
          tension: 0.35,
          fill: true,
          pointRadius: 4
        }
      ]
    }
  }

  if (type === 'radar') {
    return {
      labels,
      datasets: [
        {
          label: 'Выручка (тыс. ₽)',
          data: valuesData,
          backgroundColor: 'rgba(16, 185, 129, 0.24)',
          borderColor: '#10b981',
          borderWidth: 2,
          pointBackgroundColor: '#10b981',
          pointRadius: 3
        }
      ]
    }
  }

  return {
    labels,
    datasets: [
      {
        label: 'Выручка (тыс. ₽)',
        data: valuesData,
        backgroundColor: 'rgba(16, 185, 129, 0.78)',
        borderColor: '#10b981',
        borderWidth: 1,
        borderRadius: 6
      }
    ]
  }
}

function getPlaygroundOptions(type: SncChartType) {
  const legend = {
    labels: {
      color: tokens.value.textColor
    }
  }

  if (type === 'radar') {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend },
      scales: {
        r: {
          beginAtZero: true,
          grid: { color: tokens.value.borderColor },
          angleLines: { color: tokens.value.borderColor },
          pointLabels: { color: tokens.value.textColor },
          ticks: {
            color: tokens.value.textMutedColor,
            backdropColor: 'transparent'
          }
        }
      }
    }
  }

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend },
    scales: {
      x: {
        ticks: { color: tokens.value.textMutedColor },
        grid: { display: false }
      },
      y: {
        beginAtZero: true,
        ticks: { color: tokens.value.textMutedColor },
        grid: { color: tokens.value.borderColor }
      }
    }
  }
}

const barData = getPlaygroundData('bar')
const barOptions = computed(() => getPlaygroundOptions('bar'))

const doughnutData = {
  labels: ['Онлайн', 'Терминалы', 'Мобильное приложение'],
  datasets: [
    {
      data: [54, 31, 15],
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
      borderWidth: 0
    }
  ]
}

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: tokens.value.textColor,
        padding: 14
      }
    }
  }
}))

const playgroundControls = [
  {
    name: 'type',
    label: 'Тип (type)',
    type: 'select' as const,
    default: 'bar',
    options: ['bar', 'line', 'radar']
  }
]

const basicCode = `<SncChart type="bar" :data="barData" :options="barOptions" height="280px" />
<SncChart type="doughnut" :data="doughnutData" :options="doughnutOptions" height="280px" />`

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
    <div style="position: relative; width: 100%; height: 280px; min-width: 0">
      <SncChart
        :type="(values.type as any) || chartType"
        :data="getPlaygroundData(((values.type as any) || chartType))"
        :options="getPlaygroundOptions(((values.type as any) || chartType))"
      />
    </div>
  </template>
</SncPlayground>

## Примеры

### Столбчатая и кольцевая диаграммы

<Demo title="Bar & Doughnut" :code="basicCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 1.5rem; width: 100%">
    <div style="position: relative; height: 280px; min-width: 0">
      <SncChart type="bar" :data="barData" :options="barOptions" />
    </div>
    <div style="position: relative; height: 280px; min-width: 0">
      <SncChart type="doughnut" :data="doughnutData" :options="doughnutOptions" />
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
