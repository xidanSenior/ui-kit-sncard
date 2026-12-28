<script setup lang="ts">
import { SncButton, SncCard } from 'ui-kit-sncard'

const basicCode = `<SncCard>
  <template #title>Заголовок карточки</template>
  <template #subtitle>Краткое описание</template>
  <template #content>
    Основное содержимое карточки с поддержкой светлой и тёмной темы Aura.
  </template>
  <template #footer>
    <SncButton label="Сохранить" size="small" />
  </template>
</SncCard>`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер карточки.' },
  { name: 'header', element: 'div', description: 'Верхний слот (например, обложка).' },
  { name: 'body', element: 'div', description: 'Внутренний контейнер контента с отступами.' },
  { name: 'caption', element: 'div', description: 'Обёртка заголовка и подзаголовка.' },
  { name: 'title', element: 'div', description: 'Заголовок карточки.' },
  { name: 'subtitle', element: 'div', description: 'Подзаголовок карточки.' },
  { name: 'content', element: 'div', description: 'Основное содержимое.' },
  { name: 'footer', element: 'div', description: 'Нижняя секция (кнопки действий).' }
]

const cssTokens = [
  {
    name: '--snc-card-background',
    defaultValue: 'var(--snc-content-background)',
    description: 'Фон карточки.'
  },
  {
    name: '--snc-card-border-radius',
    defaultValue: 'var(--snc-radius-xl)',
    description: 'Скругление карточки.'
  },
  {
    name: '--snc-card-body-padding',
    defaultValue: '1.25rem',
    description: 'Внутренние отступы тела карточки.'
  }
]
</script>

# SncCard

Гибкий контейнер с выделенными слотами `#header`, `#title`, `#subtitle`, `#content` (или `#default`) и `#footer`.

## Импорт

```ts
import { SncCard } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Базовая карточка со слотами" :code="basicCode">
  <SncCard style="max-width: 26rem">
    <template #title>Заголовок карточки</template>
    <template #subtitle>Краткое описание</template>
    <template #content>
      Основное содержимое карточки с поддержкой светлой и тёмной темы Aura.
    </template>
    <template #footer>
      <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem">
        <SncButton label="Отмена" severity="secondary" outlined size="small" />
        <SncButton label="Сохранить" size="small" />
      </div>
    </template>
  </SncCard>
</Demo>

## API

<ApiTable component="SncCard" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Используйте семантические теги заголовков (`<h2>`, `<h3>`) внутри слота `#title`, если карточка формирует структуру страницы.
