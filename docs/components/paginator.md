<script setup lang="ts">
import { ref } from 'vue'
import { SncPaginator } from 'ui-kit-sncard'

const first = ref(0)
const rows = ref(10)
const reportFirst = ref(0)

const playgroundControls = [
  { name: 'totalRecords', label: 'totalRecords', type: 'number' as const, default: 120 },
  { name: 'pageLinkSize', label: 'pageLinkSize', type: 'number' as const, default: 5 },
  { name: 'alwaysShow', label: 'alwaysShow', type: 'boolean' as const, default: true }
]

const basicCode = `<SncPaginator v-model:first="first" v-model:rows="rows" :total-records="120" :rows-per-page-options="[10, 20, 50]" />`

const reportCode = `<SncPaginator v-model:first="first" :rows="10" :total-records="120" template="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink JumpToPageInput" current-page-report-template="Показано {first}-{last} из {totalRecords}" />`

const ptSections = [
  { name: 'root', element: 'nav', description: 'Корневой контейнер пагинатора.' },
  { name: 'pages', element: 'span', description: 'Группа кнопок номеров страниц.' },
  { name: 'page', element: 'button', description: 'Отдельная кнопка страницы.' },
  { name: 'current', element: 'span', description: 'Текст отчёта о текущей странице.' }
]

const cssTokens = [
  { name: '--snc-paginator-nav-button-selected-background', defaultValue: 'var(--snc-highlight-background)', description: 'Фон выбранной страницы.' },
  { name: '--snc-paginator-nav-button-selected-color', defaultValue: 'var(--snc-highlight-color)', description: 'Цвет текста выбранной страницы.' }
]
</script>

# SncPaginator

Навигация по страницам набора данных с настраиваемым шаблоном (`template`), выбором числа строк (`rowsPerPageOptions`), отчётом (`CurrentPageReport`) и переходом к номеру страницы (`JumpToPageInput`).

## Импорт

```ts
import { SncPaginator } from 'ui-kit-sncard'
// или точечно
import SncPaginator from 'ui-kit-sncard/paginator'
```

## Интерактивный Playground

<SncPlayground component-name="SncPaginator" :controls="playgroundControls">
  <template #default="{ values }">
    <SncPaginator v-model:first="first" v-model:rows="rows" :total-records="Number(values.totalRecords)" :page-link-size="Number(values.pageLinkSize)" :rows-per-page-options="[10, 20, 50]" :always-show="Boolean(values.alwaysShow)" />
  </template>
</SncPlayground>

## Примеры

### Базовый пагинатор

<Demo title="Basic" :code="basicCode">
  <SncPaginator v-model:first="first" v-model:rows="rows" :total-records="120" :rows-per-page-options="[10, 20, 50]" />
</Demo>

### Кастомный шаблон с отчётом и вводом страницы

<Demo title="Template & Report" :code="reportCode">
  <SncPaginator v-model:first="reportFirst" :rows="10" :total-records="120" template="FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink JumpToPageInput" current-page-report-template="Показано {first}-{last} из {totalRecords}" />
</Demo>

## API

<ApiTable component="SncPaginator" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Все кнопки навигации, выбор строк на странице и ввод номера страницы снабжены русскими `aria-label` из локали `SncUI`.
- Активная страница помечена `aria-current="page"`.
