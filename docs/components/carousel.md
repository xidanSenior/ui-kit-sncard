<script setup lang="ts">
import { SncCarousel, SncTag } from 'ui-kit-sncard'

const products = [
  { id: 1, name: 'Терминал T1', category: 'Кассы', price: '24 500 ₽', status: 'В наличии' },
  { id: 2, name: 'Сканер S4', category: 'Периферия', price: '8 900 ₽', status: 'В наличии' },
  { id: 3, name: 'Принтер P2', category: 'Периферия', price: '15 200 ₽', status: 'Мало' },
  { id: 4, name: 'Весы W5', category: 'Торговля', price: '19 800 ₽', status: 'В наличии' },
  { id: 5, name: 'Стойка крепления', category: 'Аксессуары', price: '3 400 ₽', status: 'Под заказ' }
]

const responsiveOptions = [
  { breakpoint: '1024px', numVisible: 2, numScroll: 1 },
  { breakpoint: '640px', numVisible: 1, numScroll: 1 }
]

const playgroundControls = [
  { name: 'numVisible', label: 'numVisible', type: 'number' as const, default: 3, min: 1, max: 4, step: 1 },
  { name: 'numScroll', label: 'numScroll', type: 'number' as const, default: 1, min: 1, max: 3, step: 1 },
  { name: 'circular', label: 'circular', type: 'boolean' as const, default: true },
  { name: 'showNavigators', label: 'showNavigators', type: 'boolean' as const, default: true },
  { name: 'showIndicators', label: 'showIndicators', type: 'boolean' as const, default: true }
]

const basicCode = `<SncCarousel
  :value="products"
  :num-visible="3"
  :num-scroll="1"
  :responsive-options="responsiveOptions"
  circular
>
  <template #item="{ data }">
    <div class="slide-card">
      <strong>{{ data.name }}</strong>
      <span>{{ data.price }}</span>
    </div>
  </template>
</SncCarousel>`

const verticalCode = `<SncCarousel
  :value="products"
  orientation="vertical"
  vertical-view-port-height="160px"
  :num-visible="1"
  :num-scroll="1"
  circular
>
  <template #item="{ data }">
    <div class="slide-card">{{ data.name }} — {{ data.price }}</div>
  </template>
</SncCarousel>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер карусели.' },
  { name: 'header', element: 'div', description: 'Область заголовка (#header).' },
  { name: 'contentContainer', element: 'div', description: 'Обёртка контента и индикаторов.' },
  { name: 'content', element: 'div', description: 'Строка с кнопками навигации и viewport.' },
  { name: 'prevButton', element: 'button', description: 'Кнопка перехода к предыдущей странице.' },
  { name: 'nextButton', element: 'button', description: 'Кнопка перехода к следующей странице.' },
  { name: 'viewport', element: 'div', description: 'Окно просмотра с overflow: hidden.' },
  { name: 'itemList', element: 'div', description: 'Лента слайдов с CSS transform.' },
  { name: 'item', element: 'div', description: 'Отдельный слайд.' },
  { name: 'indicatorList', element: 'ul', description: 'Список точек-индикаторов.' },
  { name: 'indicator', element: 'li', description: 'Элемент индикатора.' },
  { name: 'indicatorButton', element: 'button', description: 'Кнопка выбора страницы.' },
  { name: 'footer', element: 'div', description: 'Нижняя область (#footer).' },
  { name: 'empty', element: 'div', description: 'Заглушка при пустом списке.' }
]

const cssTokens = [
  { name: '--snc-carousel-transition-duration', defaultValue: '300ms', description: 'Длительность анимации переключения слайдов.' },
  { name: '--snc-carousel-indicator-width', defaultValue: '2rem', description: 'Ширина кнопки-индикатора.' },
  { name: '--snc-carousel-indicator-height', defaultValue: '0.5rem', description: 'Высота кнопки-индикатора.' },
  { name: '--snc-carousel-indicator-active-background', defaultValue: 'var(--snc-primary-color)', description: 'Цвет активного индикатора.' }
]
</script>

# SncCarousel

Адаптивная карусель контента с поддержкой циклической прокрутки, автопереключения, вертикальной ориентации, свайпов и PassThrough (`pt`).

## Импорт

```ts
import { SncCarousel } from 'ui-kit-sncard'
// или точечно
import SncCarousel from 'ui-kit-sncard/carousel'
```

## Интерактивный Playground

<SncPlayground component-name="SncCarousel" :controls="playgroundControls">
  <template #default="{ values }">
    <SncCarousel
      :value="products"
      :num-visible="Number(values.numVisible)"
      :num-scroll="Number(values.numScroll)"
      :circular="Boolean(values.circular)"
      :show-navigators="Boolean(values.showNavigators)"
      :show-indicators="Boolean(values.showIndicators)"
    >
      <template #item="{ data }">
        <div style="margin: 0.25rem; padding: 1rem; border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius); background: var(--snc-content-background)">
          <div style="font-weight: 600; margin-bottom: 0.25rem">{{ (data as any).name }}</div>
          <div style="color: var(--snc-text-muted-color); font-size: 0.875rem; margin-bottom: 0.5rem">{{ (data as any).category }}</div>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <strong>{{ (data as any).price }}</strong>
            <SncTag :value="(data as any).status" severity="secondary" />
          </div>
        </div>
      </template>
    </SncCarousel>
  </template>
</SncPlayground>

## Примеры

### Адаптивная циклическая карусель

<Demo title="Circular & Responsive" :code="basicCode">
  <SncCarousel
    :value="products"
    :num-visible="3"
    :num-scroll="1"
    :responsive-options="responsiveOptions"
    circular
  >
    <template #item="{ data }">
      <div style="margin: 0.25rem; padding: 1rem; border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius); background: var(--snc-content-background)">
        <div style="font-weight: 600">{{ (data as any).name }}</div>
        <div style="color: var(--snc-text-muted-color); font-size: 0.875rem">{{ (data as any).price }}</div>
      </div>
    </template>
  </SncCarousel>
</Demo>

### Вертикальная ориентация

<Demo title="Vertical" :code="verticalCode">
  <SncCarousel
    :value="products"
    orientation="vertical"
    vertical-view-port-height="140px"
    :num-visible="1"
    :num-scroll="1"
    circular
  >
    <template #item="{ data }">
      <div style="height: 100%; display: flex; align-items: center; justify-content: space-between; padding: 1rem; border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius); background: var(--snc-content-background)">
        <strong>{{ (data as any).name }}</strong>
        <span>{{ (data as any).price }}</span>
      </div>
    </template>
  </SncCarousel>
</Demo>

## API

<ApiTable component="SncCarousel" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Корневой контейнер использует `role="region"` и `aria-roledescription="carousel"`.
- Каждый слайд помечен `role="group"`, `aria-roledescription="slide"` и `aria-hidden` для скрытых элементов.
- Кнопки навигации и индикаторы имеют локализованные `aria-label`, а индикаторы поддерживают клавиши `ArrowLeft`, `ArrowRight`, `Home`, `End`.
- При наведении указателя или фокусе внутри карусели автопрокрутка автоматически ставится на паузу.
